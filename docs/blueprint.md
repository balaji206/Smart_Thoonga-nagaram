# **App Name**: Smart Thoonga Nagaram

## Core Features:

- Role-Based Authentication & User Management: Comprehensive user login, signup, and management across four defined roles (Municipality, Worker, Shopkeeper, Normal User), with dynamic forms and secure, protected routes leveraging Firebase Auth and Firestore for user data storage and validation.
- Madurai Makkal Kural Feed (Real-Time Transparency): A central public-facing feed for citizens to report waste, displaying real-time updates on location, waste type, and municipality progress (Reported -> Assigned -> Cleaning in Progress -> Resolved) with before/after photos and resolution details for transparency, powered by Firestore listeners.
- AI Waste Type Detection & Credit Multiplier: An AI-powered tool that classifies 'after' images of waste into specific types (dry, wet, mixed, river_side, hazardous) and applies a dynamic credit multiplier for worker incentives based on waste type, urgency, and specific conditions like rain, with all results stored in Firestore.
- Google Maps AI Waste Heatmap: An interactive heatmap integrated into the Municipality Dashboard, using GeoPoint data from reports to visualize waste hotspots (red for high, green for clean) across Madurai, with drill-down functionality to view specific reports, built with Google Maps API and Firestore.
- Key Role Dashboards (Municipality & Worker): Dedicated, responsive dashboards providing essential metrics and functionalities tailored for Municipality (including fraud log, event management, and AI Waste Heatmap) and Worker roles (jobs completed, credits earned, performance charts, and leaderboards), drawing data from Firestore.
- Waste Intelligence Chatbot: An AI-driven conversational tool allowing users to query waste-related information in natural language (e.g., waste removed in area, total waste, top worker), parsing requests and aggregating data from Firestore collections to provide informative responses.
- Emergency SLA System & Targeted Push Notifications: An urgent task management system that calculates and assigns service-level agreement deadlines based on report urgency (Low to Emergency) and triggers real-time push notifications via Firebase Cloud Messaging (FCM) to relevant users and roles based on new reports, assignments, or alerts, with SLA data stored in Firestore.

## Style Guidelines:

- Primary color: The defined brand gold, #FFD700 (Gopuram Gold), reflecting vibrancy and cultural heritage in key UI elements.
- Background color: A soft, creamy off-white, #FCFBEB, providing a clean and harmonious light scheme, subtly derived from the primary gold's hue for brand consistency.
- Accent color: A vibrant, contrasting orange, #CC5514, chosen to be analogous to the primary gold's hue, providing visual emphasis for interactive elements and calls to action.
- Secondary brand color: The specified Vaigai Teal, #008080, used according to the design system's guidelines to complement the primary gold.
- Semantic colors: Use the explicitly provided green for success states and red for alerts, ensuring clear communication within the interface.
- Headings: 'Belleza' (humanist sans-serif) to provide a modern yet slightly cultural feel, aligned with fashion and design aesthetics.
- Body text: 'Inter' (grotesque-style sans-serif) for government-grade readability and a clean, modern aesthetic suitable for long-form content and data presentation.
- Iconography: Utilize specific culturally themed icons such as 'temple bell' for notifications, 'lotus' for points, and 'Vaigai Veeran badges' for levels, supplemented by modern libraries like Lucide or Heroicons for general UI elements, ensuring consistency with the cultural + modern UI theme.
- Layout: A fully responsive and modular design, emphasizing clear information hierarchy and readability across all devices. Components should utilize clean separation and provide a spacious feel, typical of award-winning digital creative agencies.
- Animation: Subtle, responsive animations for real-time data updates, user interactions, and view transitions to provide a smooth, dynamic user experience, and immediate feedback, contributing to a premium, smart city feel.