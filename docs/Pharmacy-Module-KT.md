# Pharmacy Module KT

## Purpose

This document is a handoff guide for the pharmacy module in the frontend app. It covers:

- where the module lives
- how the major screens connect
- which Redux state and services drive the flows
- which backend APIs are called
- the business rules and implementation watch-outs that are easiest to miss

The module is primarily implemented in `app/components/Pharmacy`, `app/pages/pharmacy`, `app/services/pharmacyOrders.service.ts`, `app/services/pharmacyUsers.service.ts`, and `app/redux/slices/pharmacyorders.tsx`.

## Module map

### Pages

- `app/pages/pharmacy/index.tsx`
  Redirect-style entry page for pharmacy.
- `app/pages/pharmacy/orders/index.tsx`
  Orders dashboard page.
- `app/pages/pharmacy/orders/create/index.tsx`
  Create or resume draft order flow.
- `app/pages/pharmacy/orders/view/[orderId].tsx`
  Read/view and post-payment actions for an order.
- `app/pages/pharmacy/orders/discount/approve/index.tsx`
  Discount approval detail page.
- `app/pages/pharmacy/orders/cancel/pharmacycancelprogresspage.tsx`
  Return/cancellation progress page.
- `app/pages/pharmacy/customers/index.tsx`
  Customer dashboard page.

### Main component folders

- `app/components/Pharmacy/Dashboard`
  Orders list, filters, stats header, create button.
- `app/components/Pharmacy/Create`
  Customer selection, order meta, line items, discounts, checkout entry.
- `app/components/Pharmacy/View`
  Order summary, line items, transactions, returns, print and credit note entry points.
- `app/components/Pharmacy/Cancel`
  Return/cancellation progress UI and audit/info popups.
- `app/components/Pharmacy/Customer`
  Customer profile and customer-specific order history.

### Shared plumbing

- `app/redux/slices/pharmacyorders.tsx`
  Pharmacy-specific UI and working-order state.
- `app/services/pharmacyOrders.service.ts`
  Order CRUD, lead conversion, due/statistics, cancellation, checkout webhook URL.
- `app/services/pharmacyUsers.service.ts`
  Customer lookup, add customer, SCM item lookup, stock consume/return operations.
- `app/config/index.tsx`
  API route configuration under `pharmacyOrders`, `pharmacyOrderWebhook`, and `pharmacyUsers`.
- `app/utilities/commons.tsx`
  Important transformation helpers such as `convertIntoOrderObj`, `compareOrderInfo`, `convertApprovalHeirarchyObject`, and formatting helpers.

## High-level architecture

The pharmacy module is a Next.js route group backed by Redux state plus direct service calls through Axios.

The typical data flow is:

1. A page loads and reads route params.
2. The page fetches an order or customer via a service.
3. The result is pushed into the `pharmacyOrders` slice.
4. Container components read from the slice and render forms/tables.
5. User actions call service methods directly and then either:
   - update the slice
   - reload the page
   - navigate to another pharmacy route

This module is stateful in the UI. The `pharmacyOrders` slice acts as the temporary workspace for the active customer, active order, line items, discount, and approval context.

## Redux state

`app/redux/slices/pharmacyorders.tsx` stores the active working context for the module:

- `customerInfo`
- `products`
- `approvalInfo`
- `cancelOrder`
- `careCenterInfo`
- `productsInFacility`
- `selectedLineItems`
- `referralDoctors`
- `agreeementsList`
- `selectedAgreement`
- `activeOrder`
- `activeDiscount`
- `referredDoctor`

### Slice actions used most often

- `tagUserToOrder`
  Sets the selected customer.
- `addProductsToOrder`
  Replaces the active line items.
- `addActiveOrder`
  Replaces the active order.
- `addActiveCancelOrder`
  Seeds both `cancelOrder` and `activeOrder` for return flow.
- `addDiscountToOrder`
  Stores the currently applied discount context.
- `addApprovalInfoToOrder`
  Stores approval log metadata for discount or cancellation flows.
- `clearSlice`
  Clears most working state before a fresh order creation flow.

## Route-by-route behavior

### 1. Orders dashboard

Files:

- `app/pages/pharmacy/orders/index.tsx`
- `app/components/Pharmacy/Dashboard/index.tsx`
- `app/components/Pharmacy/Dashboard/Header/header.tsx`
- `app/components/Pharmacy/Dashboard/DataTable/index.tsx`

What it does:

- checks pharmacy permissions from `preferences`
- shows the create-order button if create permission is enabled
- lists pharmacy orders with filters for date range, search, order type, and status
- routes draft orders to the create page
- routes completed or processed orders to the view page
- routes customer identifiers to the pharmacy customer dashboard

Notable behavior:

- the create button dispatches `clearSlice()` before navigation
- filters default to current day
- the table uses `PharmacyOrdersService.getOrders(...)`
- approval timeline data is fetched via `ordersService` for some drawer interactions

### 2. Create order and edit draft flow

Files:

- `app/pages/pharmacy/orders/create/index.tsx`
- `app/components/Pharmacy/Create/index.tsx`
- `app/components/Pharmacy/Create/CustomerData/index.tsx`
- `app/components/Pharmacy/Create/LineItems/index.tsx`
- `app/components/Pharmacy/Create/Discount/index.tsx`
- `app/components/Pharmacy/Create/CustomerData/CustomerModal/index.tsx`
- `app/components/Pharmacy/Create/CustomerData/AddCustomer/index.tsx`
- `app/components/Pharmacy/Create/ReferralDoctor/index.tsx`

Entry conditions supported by the page:

- `?orderId=...`
  Loads an existing order. If status is `new`, it resumes the draft in create mode.
- `?lead=...`
  Loads an EMR lead and seeds the order context.
- `?customer=...`
  Preloads the customer and starts a fresh order.

CustomerData responsibilities:

- selects or changes customer
- loads due orders for the customer
- loads sponsor agreements when employer info exists
- supports referral doctor selection and referral creation popup
- switches retail vs corporate order type
- triggers checkout, save-as-draft, self-credit, and discount approval submission
- supports draft cancellation

LineItems responsibilities:

- product lookup through SCM-backed APIs
- stock-aware quantity selection and item editing
- discount application and round-off handling
- order amount summary
- removal of items with stock return calls

Key order actions from create flow:

- normal checkout
  Creates order, updates timestamp, creates or updates checkout, stores `checkoutId`, then redirects to payment gateway.
- save as draft
  Creates order with draft-like state and stays in the create flow.
- self credit
  Creates order, validates credit limit, creates credit bill order, then returns to list.
- discount approval
  Builds approval hierarchy through `ordersService.createApprovallog(...)`, then creates the order in pending approval state.
- cancel draft
  Marks line items as cancelled, returns stock to SCM, updates lead status, and navigates back to orders list.

### 3. Order view flow

Files:

- `app/pages/pharmacy/orders/view/[orderId].tsx`
- `app/components/Pharmacy/View/index.tsx`
- `app/components/Pharmacy/View/LineItems/index.tsx`
- `app/components/Pharmacy/View/Return-Pop-Up/index.tsx`
- `app/components/Pharmacy/View/Audit-Log-View/AuditLogView.tsx`

What it does:

- loads a non-draft order into Redux
- if the order is still `new`, redirects back to create mode
- displays customer, referral, bill type, status, totals, payment state, and timeline-related actions
- allows partial checkout continuation when due amount remains
- exposes return flow, print flow, transaction inspection, and missed-transaction reconciliation
- loads credit notes and self-credit notes separately

Important rules in view:

- return actions are allowed only for specific statuses such as `success`, `partial_paid`, `credit_bill`, and some partially returned states
- print and refund note visibility are permission-driven
- checkout continuation is available only when there is remaining due amount and the order status supports it
- payment gateway flow is reused here for partial or remaining payments

### 4. Discount approval flow

Files:

- `app/components/Pharmacy/View/Discount-Approval/DiscountApproval.tsx`
- `app/components/Pharmacy/View/Discount-Approval/OrderDiscountPendingView.tsx`
- `app/pages/pharmacy/orders/discount/approve/index.tsx`

What it does:

- lists pending pharmacy discount approvals using `ordersService.pendingApprovalsList(...)`
- fetches the full order and approval log for the selected order
- stores both `activeOrder` and `approvalInfo` in Redux
- renders approval progress and detail view for approvers

Approval types used:

- `PHARMACY_DISCOUNT_APPROVAL`
- `PHARMACY_DISCRETIONARY_APPROVAL`

### 5. Return and cancellation progress flow

Files:

- `app/components/Pharmacy/Cancel/PharmacyCancelProgress.tsx`
- `app/components/Pharmacy/Cancel/PharmacyOrderCancellation.tsx`
- `app/components/Pharmacy/Cancel/Info-Pop-Up/index.tsx`
- `app/pages/pharmacy/orders/cancel/pharmacycancelprogresspage.tsx`

What it does:

- loads the active order and approval log
- displays line item level return information
- shows return-in-progress state
- reuses popup-based info and return interactions

### 6. Customer dashboard

Files:

- `app/pages/pharmacy/customers/index.tsx`
- `app/components/Pharmacy/Customer/CustomerDashboard.tsx`
- `app/components/Pharmacy/Customer/CustomerOrders/CustomerOrders.tsx`

What it does:

- loads a customer from query params
- shows customer demographic and contact information
- fetches order statistics through `getCustomerOrderStatistics(...)`
- lists due orders and closed/cancelled orders
- supports launching a new order for the customer
- supports editing customer details for pharmacy-created users

## Service and API map

### `PharmacyOrdersService`

Configured in `app/services/pharmacyOrders.service.ts`.

Primary methods:

- `getOrders(payload)`
- `getEMRLeads(payload)`
- `updateEMRLead(payload)`
- `getCustomerDueOrders(mobileOrUhid, type)`
- `getCustomerOrderStatistics(mobileOrUhid)`
- `successCallback()`
- `createOrder(payload)`
- `createCreditBillOrder(orderId)`
- `updateOrder(payload, orderId)`
- `updateCreditBillOrder(payload, orderId)`
- `cancelOrder(payload)`
- `convertLeadToOrder(payload)`
- `updateLeadStatus(orderId, payload)`

Configured endpoints from `app/config/index.tsx`:

- `pharmacyorders`
- `pharmacyorders/leads`
- `pharmacyorders/due`
- `pharmacyorders/statistics`
- `pharmacyorders/create`
- `pharmacyorders/update`
- `pharmacyorders/cancel`
- `pharmacyorders/convert-lead-to-order`
- `pharmacyorders/update-lead-status`
- `pharmacyorders/create/credit-bill`
- `pharmacyorders/update/credit-bill`
- `pharmacyorders/scm-item`
- `pharmacyorders/scm-item/search`
- `pharmacyorders/scm-item/available-qty`
- `pharmacyorders/scm-item/consume-qty`
- `pharmacyorders/scm-item/return-qty`
- `pharmacyorders-webhook/checkout`

### `PharmacyUsersService`

Configured in `app/services/pharmacyUsers.service.ts`.

Primary methods:

- `addNewUser(data)`
- `searchProductsInFacility(payload)`
- `searchProductsByName(payload)`
- `getAvailableQtyForABatchInItem(payload)`
- `consumeQtyForItem(payload)`
- `returnQtyForItem(payload)`
- `searchUserByMobileNumber(data)`

Note on customer search:

- if the string contains letters, the service searches using `prismUHID`
- otherwise it searches by `phoneNumber`

## Permissions and feature flags

The module reads permissions from Redux `preferences`, mainly under:

- `PREFERENCE_TYPES.ONEHUB_USER_RIGHTS`
- `PREFERENCE_TYPES.IS_CREDITBILL_REQUIRED`

Common flags checked across pages:

- `pharmacy.ordersDashboard.isOrdersDashboardEnable`
- `pharmacy.createOrder.isCreateOrderEnable`
- `pharmacy.createOrder.config.isPharmacySaveAsDraftEnable`
- `pharmacy.createOrder.config.isPharmacyPartialPaymentEnable`
- `pharmacy.createOrder.config.isPharmacyPrintInvoiceEnable`
- `pharmacy.createOrder.config.isPharmacyViewTransactionEnable`
- `pharmacy.createOrder.config.isPharmacyRefundNotesEnable`
- `pharmacy.cancelOrder.isCancelOrderEnable`
- `isPharmacyCreditRequired`
- `pharmacyDueAmountAllowed`

## Core business rules implemented in UI

- Draft orders are represented by status `new`.
- Draft orders reopen in the create page instead of the view page.
- Corporate pharmacy orders require agreement selection when employer info exists.
- Discounted orders may move into approval flow instead of immediate checkout.
- Self credit creation is blocked when the customer exceeds configured due limit.
- Line item deletion and draft cancellation both attempt SCM stock return.
- Payment gateway checkout is reused for both first payment and additional payment attempts.
- Credit notes are split into normal credit notes and pharmacy self-credit notes based on `transactionRequestedMode`.

## Important helpers used heavily

These are worth reading before making behavioral changes:

- `convertIntoOrderObj(...)`
- `compareOrderInfo(...)`
- `convertApprovalHeirarchyObject(...)`
- `lineItemsFormat(...)`
- `roundToTwo(...)`
- `formatUnixToDDMMYYYY(...)`
- `formatUnixToDDMMYYYYWithTime(...)`

Most of them live in `app/utilities/commons.tsx`.

## Watch-outs and maintenance notes

### 1. Redux state is used as working memory

Many screens assume `activeOrder`, `customerInfo`, and `products` already exist in Redux. If those are missing or cleared too early, the UI breaks in subtle ways.

### 2. Permissions are read optimistically

Several places assume `preferences` always contains the expected pharmacy config and access `[0]` immediately after filtering. Missing preference payloads can cause runtime errors.

### 3. Draft edits often recreate order state

Some flows call `createOrder(...)` even while modifying an existing draft. That looks intentional in this codebase, but it is important to verify backend behavior before changing it.

### 4. Customer lookup path is overloaded

`searchUserByMobileNumber(...)` actually supports two search modes:

- alphanumeric input -> `prismUHID`
- numeric input -> `phoneNumber`

This means any caller passing a real internal `appUserId` may not get the intended lookup behavior.

### 5. SCM integration is side-effect heavy

Removing line items, cancelling drafts, and return flows all depend on successful SCM consume/return calls. Failures here can leave UI state and inventory state out of sync.

### 6. Reload-driven recovery is common

Several error paths call `router.reload()` after showing an error. That helps recover state quickly, but it also hides some intermediate failure modes during debugging.

## Suggested reading order for a new engineer

1. `app/redux/slices/pharmacyorders.tsx`
2. `app/services/pharmacyOrders.service.ts`
3. `app/services/pharmacyUsers.service.ts`
4. `app/pages/pharmacy/orders/create/index.tsx`
5. `app/components/Pharmacy/Create/CustomerData/index.tsx`
6. `app/components/Pharmacy/Create/LineItems/index.tsx`
7. `app/pages/pharmacy/orders/view/[orderId].tsx`
8. `app/components/Pharmacy/View/index.tsx`
9. `app/components/Pharmacy/Dashboard/DataTable/index.tsx`
10. `app/components/Pharmacy/Customer/CustomerDashboard.tsx`

## Change checklist

Before changing this module, validate:

- create order
- resume draft
- checkout redirect
- self credit creation
- discount approval path
- partial payment from order view
- return flow
- customer due orders view
- permission-gated buttons
- SCM stock consume and return calls

## Summary

The pharmacy module is a fairly stateful order-management workflow built around a Redux working slice, direct Axios service calls, and several permission-driven UI branches. The biggest change risks are around draft editing, stock synchronization, checkout updates, and approval-dependent status transitions.
