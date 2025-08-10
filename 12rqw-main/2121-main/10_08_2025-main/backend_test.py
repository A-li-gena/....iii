#!/usr/bin/env python3
"""
MoversSPB Backend API Testing Suite
Tests all backend API endpoints for functionality
"""

import requests
import json
import uuid
from datetime import datetime
import sys
import os

# Get the backend URL from frontend/.env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except:
        pass
    return "http://localhost:8001"

BASE_URL = get_backend_url() + "/api"
print(f"Testing backend at: {BASE_URL}")

class BackendTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.test_results = []
        self.created_order_id = None
        
    def log_test(self, test_name, success, message="", response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "response_data": response_data
        })
        
    def test_health_endpoint(self):
        """Test /api/health endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                db_connected = data.get("db_connected", False)
                
                if db_connected:
                    self.log_test("Health Check", True, f"Service healthy, DB connected. Response: {data}")
                else:
                    self.log_test("Health Check", False, f"Service healthy but DB not connected. Response: {data}")
            else:
                self.log_test("Health Check", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Health Check", False, f"Connection error: {str(e)}")
    
    def test_quote_endpoint(self):
        """Test /api/quote endpoint for price calculation"""
        test_cases = [
            {
                "name": "Gazelle 10km 2 helpers",
                "data": {"distance_km": 10.0, "vehicle_type": "gazelle", "helpers": 2}
            },
            {
                "name": "Truck 25km 0 helpers", 
                "data": {"distance_km": 25.0, "vehicle_type": "truck", "helpers": 0}
            },
            {
                "name": "Minivan 5km 1 helper",
                "data": {"distance_km": 5.0, "vehicle_type": "minivan", "helpers": 1}
            }
        ]
        
        for case in test_cases:
            try:
                response = self.session.post(
                    f"{self.base_url}/quote",
                    json=case["data"],
                    timeout=10
                )
                
                if response.status_code == 200:
                    data = response.json()
                    price = data.get("price_rub", 0)
                    breakdown = data.get("breakdown", {})
                    
                    if price > 0 and breakdown:
                        self.log_test(f"Quote - {case['name']}", True, 
                                    f"Price: {price} RUB, Breakdown: {breakdown}")
                    else:
                        self.log_test(f"Quote - {case['name']}", False, 
                                    f"Invalid response structure: {data}")
                else:
                    self.log_test(f"Quote - {case['name']}", False, 
                                f"HTTP {response.status_code}: {response.text}")
                    
            except Exception as e:
                self.log_test(f"Quote - {case['name']}", False, f"Error: {str(e)}")
    
    def test_create_order(self):
        """Test /api/orders POST endpoint"""
        order_data = {
            "customer_name": "Иван Петров",
            "customer_phone": "+7-921-123-4567",
            "pickup_address": "Невский проспект, 28, Санкт-Петербург",
            "dropoff_address": "Московский проспект, 150, Санкт-Петербург", 
            "distance_km": 15.5,
            "vehicle_type": "gazelle",
            "helpers": 2,
            "notes": "Тестовый заказ для проверки API"
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/orders",
                json=order_data,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                order_id = data.get("id")
                price = data.get("price_rub")
                status = data.get("status")
                
                if order_id and price and status:
                    self.created_order_id = order_id
                    self.log_test("Create Order", True, 
                                f"Order created: ID={order_id[:8]}, Price={price} RUB, Status={status}")
                else:
                    self.log_test("Create Order", False, f"Missing required fields in response: {data}")
            else:
                self.log_test("Create Order", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Create Order", False, f"Error: {str(e)}")
    
    def test_get_orders(self):
        """Test /api/orders GET endpoint"""
        try:
            # Test getting all orders
            response = self.session.get(f"{self.base_url}/orders", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get Orders List", True, f"Retrieved {len(data)} orders")
                    
                    # If we have orders, test getting specific order
                    if data and self.created_order_id:
                        self.test_get_specific_order()
                else:
                    self.log_test("Get Orders List", False, f"Expected list, got: {type(data)}")
            else:
                self.log_test("Get Orders List", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Get Orders List", False, f"Error: {str(e)}")
    
    def test_get_specific_order(self):
        """Test /api/orders/{id} GET endpoint"""
        if not self.created_order_id:
            self.log_test("Get Specific Order", False, "No order ID available for testing")
            return
            
        try:
            response = self.session.get(f"{self.base_url}/orders/{self.created_order_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") == self.created_order_id:
                    self.log_test("Get Specific Order", True, 
                                f"Retrieved order {self.created_order_id[:8]} successfully")
                else:
                    self.log_test("Get Specific Order", False, f"Order ID mismatch: {data}")
            elif response.status_code == 404:
                self.log_test("Get Specific Order", False, "Order not found (404)")
            else:
                self.log_test("Get Specific Order", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Get Specific Order", False, f"Error: {str(e)}")
    
    def test_update_order(self):
        """Test /api/orders/{id} PATCH endpoint"""
        if not self.created_order_id:
            self.log_test("Update Order", False, "No order ID available for testing")
            return
            
        update_data = {
            "status": "confirmed",
            "notes": "Заказ подтвержден через API тест"
        }
        
        try:
            response = self.session.patch(
                f"{self.base_url}/orders/{self.created_order_id}",
                json=update_data,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "confirmed":
                    self.log_test("Update Order", True, 
                                f"Order {self.created_order_id[:8]} updated to confirmed status")
                else:
                    self.log_test("Update Order", False, f"Status not updated correctly: {data}")
            else:
                self.log_test("Update Order", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Update Order", False, f"Error: {str(e)}")
    
    def test_stats_summary(self):
        """Test /api/stats/summary endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/stats/summary", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                total_orders = data.get("total_orders")
                by_status = data.get("by_status", {})
                total_revenue = data.get("total_revenue")
                
                if total_orders is not None and by_status and total_revenue is not None:
                    self.log_test("Stats Summary", True, 
                                f"Total orders: {total_orders}, Revenue: {total_revenue} RUB, By status: {by_status}")
                else:
                    self.log_test("Stats Summary", False, f"Missing required fields: {data}")
            else:
                self.log_test("Stats Summary", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Stats Summary", False, f"Error: {str(e)}")
    
    def test_users_endpoint(self):
        """Test /api/users endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/users", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Users List", True, f"Retrieved {len(data)} users")
                else:
                    self.log_test("Users List", False, f"Expected list, got: {type(data)}")
            else:
                self.log_test("Users List", False, f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Users List", False, f"Error: {str(e)}")
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("=" * 60)
        print("🚀 STARTING MOVERSPB BACKEND API TESTS")
        print("=" * 60)
        
        # Test in logical order
        self.test_health_endpoint()
        self.test_quote_endpoint()
        self.test_create_order()
        self.test_get_orders()
        self.test_update_order()
        self.test_stats_summary()
        self.test_users_endpoint()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Total tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success rate: {(passed/total*100):.1f}%")
        
        if passed == total:
            print("\n🎉 ALL TESTS PASSED! Backend is working correctly.")
            return True
        else:
            print(f"\n⚠️  {total - passed} tests failed. Check the details above.")
            return False

def main():
    """Main test execution"""
    tester = BackendTester()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()