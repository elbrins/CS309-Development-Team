# Week 3 Contribution - Alaa

## Feature Implemented (F1 - Digital E-Library)
- Added digital library API functions in `frontend/src/api.js`:
  - `getDigitalResources()` (`GET /digital`)
  - `uploadDigitalPdf({ bookId, file })` (`POST /digital` with `multipart/form-data` using `bookId` and `pdf`)
  - `setDigitalApproval(resourceId, approved)` (`PATCH /digital/:id/approval`)
- Created `frontend/src/pages/DigitalLibraryPage.jsx`:
  - Student / Guest view: shows `approved` digital resources and provides an `Open PDF` link.
  - Librarian view: provides a form to select a book and upload a PDF file, filter resources (`All`, `Pending`, `Approved`), and click `Approve` or `Reject`.
- Added the `E-Library` navigation link in `frontend/src/components/Layout.jsx` and registered the `/digital-library` route in `frontend/src/App.js`.

## App Testing & Notes
- Tested `/digital-library` and main app flows across `student`, `librarian`, and `guest` views.
- Notes / bugs observed during testing:
  - None so far / add any note here.