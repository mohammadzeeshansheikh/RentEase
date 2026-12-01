# PROJECT: RentEase – Indian Property Rental Management Platform

## 1. Project Overview

Build a modern, premium, fully responsive property rental management web application named **RentEase**.

**Tagline:** Find Your Space. Make It Home.

RentEase is an Indian property rental platform where users can discover rental properties, explore property details, save favourites, and submit rental requests.

Administrators should have complete control over property listings, users, categories, rental requests, and reviews.

The website must be designed primarily for Indian users, considering Indian cities, locations, currency, property types, and rental preferences.

The application must have two roles:
1. ADMIN
2. USER

---## 2. Mandatory Technology Stack

Use ONLY the following technologies:

- React
- Vite
- JavaScript
- JSX
- Tailwind CSS
- Axios
- JSON Server
- React Router DOM
- React Hook Form
- Context API
- ESLint
- HTML5
- CSS3
- localStorage

Important restrictions:
- Do not use TypeScript.
- Do not use Next.js.
- Do not use Redux.
- Do not use Bootstrap.
- Do not use Material UI.
- Do not use Ant Design.
- Do not use Express.js.
- Do not use a real database.
- Do not use unnecessary dependencies.

Use JSON Server as the mock REST API.

---

## 3. Installation and Configuration

Create the project using:

npm create vite@latest rentease

Select React and JavaScript.

Install dependencies:

npm install
npm install react-router react-router-dom
npm install axios
npm install react-hook-form
npm install tailwindcss @tailwindcss/vite
npm install json-server

Configure:
- React frontend: http://localhost:5000
- JSON Server: http://localhost:5001

Start JSON Server:

npx json-server db.json --port 5001

Start React:

npm run dev -- --host localhost --port 5000

Configure Vite and Tailwind correctly.

Make sure the project starts without configuration errors.

---

## 4. UI/UX DESIGN – VERY IMPORTANT

The design quality is one of the highest priorities.

Create a premium, modern real estate website with a sophisticated glassmorphism design.

### Design Style

Use:
- Glassmorphism UI.
- Frosted glass cards.
- Background blur effects.
- Transparent navigation bars.
- Soft shadows.
- Subtle gradients.
- Smooth hover animations.
- Animated page transitions.
- Floating decorative elements.
- Elegant typography.
- Modern property cards.
- Rounded corners.
- Beautiful dashboard layouts.

### Suggested Colour Palette

Primary:
- Deep Navy: #101828
- Royal Blue: #2563EB
- Sky Blue: #60A5FA
- White: #FFFFFF

Glass effects:
- rgba(255,255,255,0.10)
- rgba(255,255,255,0.18)
- backdrop-filter: blur(16px)

Accent:
- Emerald: #10B981
- Gold: #F59E0B

Dark mode:
## Dark Mode – Pure Black Theme (Mandatory)

The dark mode must follow a premium OLED-style black glassmorphism design.

### Dark Mode Colour Palette

- Main Background: `#000000`
- Secondary Background: `#050505`
- Card Background: `#0A0A0A`
- Glass Background: `rgba(255, 255, 255, 0.04)`
- Glass Border: `rgba(255, 255, 255, 0.10)`
- Primary Text: `#FFFFFF`
- Secondary Text: `#A3A3A3`
- Muted Text: `#737373`
- Primary Accent: `#3B82F6`
- Success: `#10B981`
- Warning: `#F59E0B`
- Danger: `#EF4444`

### Dark Mode Design Requirements

1. Use pure black `#000000` for the main application background.
2. Use nearly black surfaces for cards, sidebars, modals and dropdowns.
3. Apply subtle glassmorphism with backdrop blur.
4. Use thin, transparent white borders.
5. Use white typography with proper contrast.
6. Use subtle blue and emerald accents.
7. Avoid navy, purple and grey-heavy backgrounds.
8. Use soft shadows and subtle glowing effects.
9. Maintain consistent black styling across all pages.
10. Ensure property images remain visually prominent.

### Glassmorphism Effects

- Navbar: transparent black glass.
- Sidebar: black glass with subtle border.
- Dashboard cards: `rgba(255,255,255,0.04)`.
- Modals: near-black glass surfaces.
- Dropdowns: black background with subtle borders.
- Property cards: black surfaces with glass borders.

### Light Mode

Keep the light mode separate:

- Main Background: `#F5F7FA`
- Card Background: `#FFFFFF`
- Primary Text: `#111827`
- Secondary Text: `#6B7280`
- Accent: `#2563EB`

### Theme Behaviour

- Add a global Light/Dark toggle.
- Save the selected theme in localStorage.
- Apply theme consistently throughout the application.
- Use smooth colour transitions.
- Prevent white flashes when loading dark mode.
- Ensure readable text and accessible contrast.
- Theme changes must not reset when navigating between pages.

Light mode:
- Background: #F4F7FB
- Cards: rgba(255,255,255,0.75)
- Text: #101828

### Animation Requirements

Implement smooth animations throughout the website:

1. Fade-in animation when pages load.
2. Slide-up animation for content sections.
3. Smooth hover effects on property cards.
4. Image zoom on property card hover.
5. Animated buttons.
6. Smooth sidebar transitions.
7. Glass navbar transitions.
8. Smooth modal opening and closing.
9. Animated dashboard statistics.
10. Smooth light/dark theme transitions.
11. Loading skeleton animations.
12. Smooth dropdown menus.

Use CSS animations and transitions.

Do not use excessive animations that affect performance.

Respect prefers-reduced-motion accessibility settings.

---

## 5. Indian Market Requirements

Design the application specifically for Indian customers.

### Currency

Use Indian Rupees (₹).

Examples:
- ₹8,000/month
- ₹12,500/month
- ₹18,000/month
- ₹25,000/month
- ₹45,000/month

Use Indian number formatting:

₹1,25,000

### Supported Cities

Include:
- Nagpur
- Mumbai
- Pune
- Bengaluru
- Hyderabad
- Delhi
- Noida
- Gurugram
- Chennai
- Kolkata
- Ahmedabad
- Jaipur

### Property Types

- Apartment
- Flat
- Independent House
- Villa
- PG
- Hostel
- Studio Apartment
- Commercial Space

### Rental Preferences

Include:
- Bachelor Friendly
- Family Friendly
- Girls PG
- Boys PG
- Furnished
- Semi-Furnished
- Unfurnished
- Pet Friendly
- Parking Available

### Indian Rental Features

Include:
- Monthly Rent
- Security Deposit
- Maintenance Charges
- Available From
- Preferred Tenants
- Furnishing Status
- Parking Availability
- Water Supply
- Electricity Availability

Phone number validation must follow Indian mobile number rules.

Use INR currency formatting and DD/MM/YYYY date formatting.

---

## 6. Public Website Pages

### Home Page

Create a beautiful landing page containing:

- Premium glass navbar.
- RentEase logo.
- Hero section with property background image.
- Main heading: "Find Your Perfect Home in India".
- Subtitle describing the platform.
- Location search.
- Property type selection.
- Monthly budget filter.
- Search Properties button.
- Featured properties.
- Popular cities.
- Property categories.
- How It Works section.
- Why Choose RentEase section.
- Testimonials.
- Call-to-action section.
- Professional footer.

The home page should feel like a premium real estate startup website.

### Explore Properties

Features:
- Property listing grid.
- Search by location.
- Filter by city.
- Filter by property type.
- Minimum and maximum rent.
- Bedrooms filter.
- Furnishing filter.
- Tenant preference filter.
- Sort by price.
- Sort by latest.
- Grid/list view.
- Pagination.

### Property Details

Display:
- Property image gallery.
- Property title.
- Monthly rent.
- Location.
- Full description.
- Bedrooms.
- Bathrooms.
- Property area.
- Furnishing details.
- Security deposit.
- Maintenance charges.
- Available date.
- Amenities.
- Tenant preferences.
- Owner/contact information.
- Add to favourites.
- Request Rental button.

### Other Public Pages

- About Us
- Contact Us
- Login
- Register
- 404 Not Found

---

## 7. Authentication System

Implement authentication using Axios and JSON Server.

Features:
- User registration.
- User login.
- Logout.
- Password validation.
- Email validation.
- Indian mobile number validation.
- Duplicate email checking.
- Role-based authentication.
- Persistent login.
- Protected routes.

Create:
- AuthContext.jsx
- ProtectedRoute.jsx
- AdminRoute.jsx
- UserRoute.jsx

Roles:
- ADMIN
- USER

Create an initial admin account inside db.json.

Important:
Do not allow users to register themselves as administrators.

For this learning project, implement mock authentication with JSON Server and localStorage. Clearly separate this from production-grade authentication, which requires a secure backend.

---

## 8. Admin Dashboard

Create a premium glassmorphism admin dashboard.

### Dashboard Overview

Display statistics:
- Total Properties.
- Available Properties.
- Rented Properties.
- Total Users.
- Total Rental Requests.
- Pending Requests.

Include:
- Statistics cards.
- Recent rental requests.
- Recently added properties.
- Property availability overview.
- Recent activities.

### Property Management

Admin must be able to:

CREATE:
- Add new properties.
- Upload or provide property image URLs.
- Add property descriptions.
- Add pricing and amenities.

READ:
- View all properties.
- View individual property details.
- Search and filter properties.

UPDATE:
- Edit property information.
- Update rental price.
- Update property availability.

DELETE:
- Delete properties.
- Show confirmation dialog before deletion.

### User Management

- View registered users.
- Search users.
- View user details.
- Edit user information.
- Activate/deactivate users.
- Delete users where appropriate.

Never allow an admin to accidentally remove their own administrator access.

### Category Management

- Add categories.
- Edit categories.
- Delete categories.
- View category information.

### Rental Request Management

- View all rental requests.
- Approve requests.
- Reject requests.
- Update request status.
- View applicant information.
- Filter by pending, approved, rejected.

### Review Management

- View reviews.
- Delete inappropriate reviews.
- Monitor ratings.

---

## 9. User Dashboard

Create a separate user dashboard.

### Dashboard Overview

Display:
- Total Rental Requests.
- Pending Requests.
- Approved Requests.
- Favourite Properties.

### User Features

- Browse properties.
- Search properties.
- Apply advanced filters.
- View property details.
- Add/remove favourites.
- Submit rental requests.
- Cancel pending requests.
- Track rental request status.
- View booking history.
- Submit property reviews.
- Update profile.
- Change password (mock implementation).

Users must not access administrator pages or perform administrator operations.

---

## 10. Database Structure

Create db.json with the following collections:

1. users
2. properties
3. categories
4. rentalRequests
5. favorites
6. reviews

Use realistic Indian dummy data.

Include:
- One admin account.
- At least five regular users.
- At least fifteen properties across different Indian cities.
- At least six property categories.
- Sample rental requests.
- Sample favourites.
- Sample reviews.

Make sure IDs and relationships are consistent.

---

## 11. Axios API Integration

Create reusable API services.

Suggested structure:

services/
- api.js
- authService.js
- propertyService.js
- userService.js
- categoryService.js
- rentalService.js
- favoriteService.js
- reviewService.js

Use Axios for all communication with JSON Server.

Use:
- async/await.
- try/catch.
- Proper error handling.
- Loading states.
- Empty states.
- Axios interceptors where appropriate.

Do not directly use fetch().

Do not write repeated Axios requests inside every component.

---

## 12. Form Validation

Use React Hook Form.

Implement proper validation for:

Registration:
- Full name.
- Email.
- Indian mobile number.
- Password.
- Confirm password.

Login:
- Email.
- Password.

Property Form:
- Property title.
- Property type.
- City.
- Full address.
- Monthly rent.
- Security deposit.
- Bedrooms.
- Bathrooms.
- Property area.
- Description.
- Image URL.

Rental Request:
- Applicant name.
- Mobile number.
- Email.
- Preferred moving date.
- Number of occupants.
- Additional message.

Display clear validation messages.

Prevent invalid submissions.

---

## 13. Light/Dark Mode

Implement a global theme system using Context API.

Requirements:
- Theme toggle.
- Persistent theme using localStorage.
- Smooth theme transitions.
- Proper contrast.
- Glass effects in both themes.
- Consistent styling across every page.

The theme must work throughout the entire application.

---

## 14. Responsive Design

The application must work properly on:

- Small mobile phones.
- Large mobile phones.
- Tablets.
- Laptops.
- Desktop monitors.
- Large screens.

Requirements:
- Mobile navigation menu.
- Responsive dashboard sidebar.
- Responsive property grid.
- Responsive forms.
- Responsive tables.
- No horizontal overflow.
- Touch-friendly buttons.
- Proper spacing on smaller screens.

Do not design only for desktop.

---

## 15. Folder Structure

Use a clean, scalable structure:

src/
  assets/
  components/
    common/
    layout/
    forms/
    property/
    dashboard/
  context/
    AuthContext.jsx
    ThemeContext.jsx
  hooks/
  pages/
    public/
    auth/
    admin/
    user/
  routes/
    ProtectedRoute.jsx
    AdminRoute.jsx
    UserRoute.jsx
  services/
    api.js
    authService.js
    propertyService.js
    userService.js
    rentalService.js
  utils/
  App.jsx
  main.jsx
  index.css

db.json

You can extend the structure when necessary, but avoid unnecessary files.

---

## 16. Code Quality Requirements

- Write clean and readable code.
- Use functional components.
- Use React Hooks correctly.
- Follow reusable component architecture.
- Avoid unnecessary code duplication.
- Use meaningful variable names.
- Keep API logic separate.
- Handle API errors.
- Add loading indicators.
- Add empty states.
- Use proper semantic HTML.
- Follow ESLint rules.
- Avoid unnecessary dependencies.
- Ensure there are no console errors.
- Ensure there are no broken routes.
- Ensure every button has a working action.

---

## 17. Development Instructions

Build the application incrementally.

Do not generate the entire application in one response.

Follow this development sequence:

PHASE 1: Project setup and boilerplate.

PHASE 2: Tailwind configuration and global design system.

PHASE 3: Folder structure and routing.

PHASE 4: JSON Server database and Axios configuration.

PHASE 5: Authentication and role-based authorization.

PHASE 6: Public website and homepage.

PHASE 7: Property listing and property details.

PHASE 8: Admin dashboard.

PHASE 9: Admin CRUD operations.

PHASE 10: User dashboard.

PHASE 11: Rental requests and favourites.

PHASE 12: Reviews and profile management.

PHASE 13: Light/Dark mode.

PHASE 14: Animations and responsive improvements.

PHASE 15: Testing and bug fixing.

### STRICT RULES

1. Complete one phase at a time.
2. Do not skip phases.
3. Do not modify previously completed code unnecessarily.
4. Before writing code, explain which files will be created.
5. Provide complete code for each requested file.
6. Never provide incomplete code snippets when a complete file is requested.
7. Maintain consistency in imports, exports, routes and API endpoints.
8. Do not introduce libraries outside the approved stack.s
9. Ensure all functionality works with JSON Server.
10. Prioritize professional UI quality.

## FINAL EXPECTATION

The final product should look and feel like a premium Indian real estate technology startup.

It should combine:
- Modern glassmorphism.
- Beautiful property photography.
- Smooth animations.
- Professional dashboards.
- Fully functional CRUD operations.
- Role-based authentication.
- Indian rental market requirements.
- Responsive design.
- Clean React architecture.

The final website should be portfolio-ready, visually impressive, maintainable, and functionally complete.

Start with PHASE 1 only. Do not proceed to PHASE 2 until I approve PHASE 1.

