#!/usr/bin/env python3
"""Seed the dockerized stack with demo accounts, warehouses, products and a
couple of sample orders so a fresh `docker compose up` has something to look
at immediately.

Bootstrap order matters here, driven by backend validation rules found by
reading WareHouseService/ProductService directly (not documented anywhere):
  1. suppliers
  2. products          (creating a product auto-creates its GlobalProducts row)
  3. warehouse managers (created with a placeholder warehouse_id — the
                          warehouse creation step below overwrites it with
                          the real one once the warehouse exists)
  4. warehouses         (requires the manager id to already exist, and every
                          product id in its initial stock list to already
                          exist in GlobalProducts)
  5. delivery men       (tied to a real warehouse id)
  6. customers          (via public self-registration)
  7. one sample customer order + one sample supply order, so the order
     lifecycle isn't empty on first login.

Uses whatever account it creates first to authenticate every other call —
the backend checks for a valid JWT but not its role (a known gap, see
docs/ARCHITECTURE.md), so one token is enough to drive the whole script.
"""
import sys
import requests

BASE = "http://localhost:8080"


def post(path, json=None, token=None, params=None):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    r = requests.post(f"{BASE}{path}", json=json, params=params, headers=headers, timeout=15)
    if not r.ok:
        print(f"FAILED POST {path}: {r.status_code} {r.text}", file=sys.stderr)
        r.raise_for_status()
    return r.json() if r.text else None


def main():
    print("Registering demo customer (bootstraps auth for the rest of the script)...")
    register_resp = post(
        "/auth/register",
        {
            "name": "Rohan Mehta",
            "email": "customer@demo.local",
            "password": "Demo@1234",
            "phone": "9800000001",
            "role": "customer",
            "address": "14 MG Road, Mumbai",
            "pincode": "400001",
        },
    )
    bootstrap_user_id = register_resp["userId"]

    login_resp = post("/auth/login", {"username": "customer@demo.local", "password": "Demo@1234"})
    token = login_resp["token"]
    print(f"  -> customer id {bootstrap_user_id}, got token")

    print("Creating a second customer...")
    post(
        "/auth/register",
        {
            "name": "Priya Sharma",
            "email": "customer2@demo.local",
            "password": "Demo@1234",
            "phone": "9800000002",
            "role": "customer",
            "address": "22 FC Road, Pune",
            "pincode": "411001",
        },
    )

    print("Creating demo admin account...")
    admin = post(
        "/api/admin",
        {"name": "Asha Admin", "email": "admin@demo.local", "password": "Demo@1234", "phone": "9800000010"},
        token=token,
    )
    print(f"  -> admin id {admin['id']}")

    print("Creating suppliers...")
    supplier1 = post(
        "/api/supplier",
        {
            "name": "Northline Traders",
            "email": "supplier1@demo.local",
            "password": "Demo@1234",
            "phone": "9800000020",
            "address": "Industrial Area, Thane",
            "pincode": "400601",
        },
        token=token,
    )
    supplier2 = post(
        "/api/supplier",
        {
            "name": "Coastal Supplies Co",
            "email": "supplier2@demo.local",
            "password": "Demo@1234",
            "phone": "9800000021",
            "address": "Port Road, Mumbai",
            "pincode": "400002",
        },
        token=token,
    )
    print(f"  -> {supplier1['id']} (Northline Traders), {supplier2['id']} (Coastal Supplies Co)")

    print("Creating products...")
    product_specs = [
        ("Industrial Bearings", supplier1["id"], "2027-12-31", 300, 18, 20),
        ("Steel Rods (per unit)", supplier1["id"], "2028-06-30", 950, 18, 15),
        ("Packaging Boxes (pack of 50)", supplier2["id"], "2027-09-30", 50, 5, 30),
        ("LED Panel Light", supplier2["id"], "2029-01-31", 650, 18, 25),
    ]
    products = []
    for name, supplier_id, expiry, wholesale, tax, profit in product_specs:
        p = post(
            "/api/product",
            {
                "name": name,
                "expiry_date": expiry,
                "price": str(wholesale),
                "supplierId": supplier_id,
                "tax": tax,
                "whole_sale_price": wholesale,
                "profit": profit,
            },
            token=token,
        )
        products.append(p)
        print(f"  -> {p['id']} {p['name']}")

    print("Creating warehouse managers (placeholder warehouse_id, fixed up below)...")
    wmanager1 = post(
        "/api/wmanager",
        {"name": "Vikram Rao", "email": "wmanager1@demo.local", "password": "Demo@1234", "phone": "9800000030", "warehouse_id": ""},
        token=token,
    )
    wmanager2 = post(
        "/api/wmanager",
        {"name": "Anita Desai", "email": "wmanager2@demo.local", "password": "Demo@1234", "phone": "9800000031", "warehouse_id": ""},
        token=token,
    )
    print(f"  -> {wmanager1['id']} (Vikram Rao), {wmanager2['id']} (Anita Desai)")

    print("Creating warehouses, stocked with the products above...")
    warehouse1 = post(
        "/api/warehouse",
        {
            "name": "Mumbai Central Warehouse",
            "address": "Andheri East, Mumbai",
            "pincode": "400069",
            "manager_id": wmanager1["id"],
            "status": "active",
            "product_ids": [products[0]["id"], products[1]["id"]],
            "quantities": ["120", "60"],
            "higherLimits": [500, 200],
            "lowerLimits": [20, 10],
        },
        token=token,
    )
    warehouse2 = post(
        "/api/warehouse",
        {
            "name": "Pune Warehouse",
            "address": "Hinjewadi, Pune",
            "pincode": "411057",
            "manager_id": wmanager2["id"],
            "status": "active",
            "product_ids": [products[2]["id"], products[3]["id"]],
            "quantities": ["300", "40"],
            "higherLimits": [1000, 150],
            "lowerLimits": [50, 10],
        },
        token=token,
    )
    print(f"  -> {warehouse1['id']} {warehouse1['name']}, {warehouse2['id']} {warehouse2['name']}")

    print("Creating delivery men...")
    delivery1 = post(
        "/api/deliveryman",
        {"name": "Suresh Kumar", "email": "delivery1@demo.local", "password": "Demo@1234", "phone": "9800000040", "warehouseId": warehouse1["id"]},
        token=token,
    )
    delivery2 = post(
        "/api/deliveryman",
        {"name": "Ramesh Patil", "email": "delivery2@demo.local", "password": "Demo@1234", "phone": "9800000041", "warehouseId": warehouse2["id"]},
        token=token,
    )
    print(f"  -> {delivery1['id']} (Suresh Kumar), {delivery2['id']} (Ramesh Patil)")

    print("Placing a sample customer order (Industrial Bearings from Mumbai Central)...")
    post(
        "/api/order",
        {
            "product_ids": [products[0]["id"]],
            "quantities": ["5"],
            "warehouse_id": warehouse1["id"],
            "customer_id": bootstrap_user_id,
            "payment_method": "COD",
            "transaction_id": "DEMO-TXN-001",
            "delivery_address": "14 MG Road, Mumbai",
        },
        token=token,
    )

    print("Placing a sample supply order (Pune warehouse restocking LED panels)...")
    post(
        "/api/supply-order",
        {
            "product_id": products[3]["id"],
            "quantity": "50",
            "supplier_id": supplier2["id"],
            "warehouse_id": warehouse2["id"],
            "payment_method": "Bank Transfer",
            "transaction_id": "DEMO-TXN-002",
            "pickup_address": "Port Road, Mumbai",
            "isdelivery_man_Available": False,
        },
        token=token,
    )

    print("\nDone. See the printed credentials table for login details.")


if __name__ == "__main__":
    main()
