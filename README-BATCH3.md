# Batch 3 — SAP connectivity foundation (Procurement)

This batch adds a server-side, GET-only SAP API client and a protected procurement purchase-order route.

## Configuration

Set these as server-side deployment environment variables (never expose them with a `NEXT_PUBLIC_` prefix):

- `SAP_API_BASE_URL`: base URL reachable from the deployed app
- `SAP_PURCHASE_ORDERS_PATH`: relative path for the approved purchase-order read API
- `SAP_API_TOKEN`: optional bearer token for environments that use one

The route is `GET /api/procurement/purchase-orders` and requires an authenticated workspace member. It does not implement SAP BTP Destination Service token exchange; that depends on the hosting/runtime and the configured destination/authentication flow. Do not point this at a write endpoint. SAP-side authorization remains required.

## Verification required

Before connecting a live system, confirm the destination/API base URL, authentication method, and the SAP-supported purchase-order API path for the customer's S/4HANA or other SAP system. No live SAP request has been verified by this scaffold.
