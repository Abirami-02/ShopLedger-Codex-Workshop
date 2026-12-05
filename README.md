<<<<<<< HEAD
# ShopLedger

A retail billing and inventory management application focused on reliable checkout, GST calculations, order history, customer credit tracking, and stock management.

This repository contains fixes and regression tests developed as part of the **Codex Workshop Bug-Fix Challenge**.

## Project Overview

ShopLedger supports retail operations such as:

- Product and inventory management
- GST-aware billing and invoicing
- Discount and coupon handling
- Order history and date-range filtering
- Customer Khata and settlement tracking
- Stock reservation and restoration during order cancellation

The objective of this project was to identify and resolve functional bugs affecting billing accuracy, order management, customer balances, and inventory consistency.

## Workshop Tickets

### Ticket 1 – GST Audit and Invoice Consistency

**Assigned modules:** `lib/invoice.js` and `lib/tax.js` (only if required)

**Issues reported:**
- GST Audit flagged 7 out of 8 orders.
- Order #1002 applied inconsistent discount and GST calculations between checkout and invoice.
- Order #1004 ignored the ₹150 discount cap.
- Orders #1001 and #1007 applied 18% GST instead of their applicable 5% and 12% rates.
- Only order #1008 matched correctly.

**Fix focus:**
- Consistent checkout and invoice calculations.
- Correct GST slab application.
- Discount cap enforcement.
- Accurate invoice totals and tax reconciliation.

### Ticket 2 – Order History and Customer Khata

**Assigned modules:** `lib/orders.js` (list only), `lib/dates.js`, `lib/ledger.js`, `routes/customers.js`

**Issues reported:**
- Order History did not consistently display orders newest first.
- Date-range filters returned incorrect results.
- Mixed date formats caused sorting and filtering inconsistencies.
- Recording a ₹500 settlement incorrectly concatenated numeric values, producing an incorrect Total Settled and Balance Due.

**Fix focus:**
- Correct chronological order sorting.
- Reliable date normalization and filtering.
- Accurate customer settlement calculations.
- Consistent numeric handling of financial values.

### Ticket 3 – Inventory and Order Cancellation

**Assigned modules:** `lib/inventory.js` and `lib/orders.js` (cancel only)

**Issues reported:**
- The final sellable unit could not be purchased.
- Available stock calculations failed for partially reserved inventory.
- Cancelling a pending order changed its status but did not restore its items to stock.

**Fix focus:**
- Correct sellable stock validation.
- Reliable stock reservation.
- Inventory restoration after cancellation.
- Prevention of duplicate stock restoration during repeated cancellation.

## Tech Stack

- JavaScript
- Node.js
- Express.js
- JSON-based demo data
- Node.js built-in test runner

## Testing

Regression tests were added for the reported issues and related edge cases.

**Latest local test result: 23 tests passed, 0 failed.**

Test coverage includes:

- GST slabs and discount calculations
- Invoice reconciliation
- Order sorting and date filtering
- Customer settlement calculations
- Stock validation and reservations
- Cancellation and stock restoration
- Invalid quantities and duplicate product lines

Run the test suite:

```bash
npm test
```

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone <your-github-repository-url>
```

Navigate into the project:

```bash
cd ShopLedger
```

Install dependencies:

```bash
npm install
```

Run the tests:

```bash
npm test
```

Start the application using the start script configured in `package.json`.

## Project Structure

```text
ShopLedger/
├── config.js
├── data/
├── docs/
├── lib/
├── public/
├── routes/
├── test/
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Learning Outcomes

- Debugging existing application logic
- Understanding GST and discount reconciliation
- Handling date normalization and filtering
- Maintaining accurate financial calculations
- Implementing inventory reservation and restoration
- Writing regression tests for edge cases
- Using Git and GitHub for project version control

## Workshop

Codex Workshop – Bug Fix Challenge

The project was provided as a workshop codebase, and the assigned tickets were addressed through debugging, implementation, and regression testing.

---

*Built and tested as part of a hands-on software debugging and problem-solving exercise.*
=======
# ShopLedger-Codex-Workshop
A retail management application improved through the Codex Workshop Bug-Fix Challenge, featuring GST invoice reconciliation, accurate order history and customer settlements, and reliable inventory management with regression testing.
>>>>>>> 572f1cffa3d946297bcdce37dfdec215a3daa810
