# CampusVoice — One Campus, One Voice

CampusVoice is a college announcement platform that brings campus updates, academic announcements, events, and placement opportunities together in one place. It provides students with a simple way to discover announcements and enables authenticated users to share important campus information.

## Features

- **User Authentication:** Sign up, sign in, sign out, and password recovery.
- **Announcement Management:** Create and publish announcements with a category, title, description, date, and time.
- **Search:** Quickly find announcements using keywords.
- **Category Filtering:** Browse announcements by Academic, Events, and Placement.
- **Sorting:** Organize announcements using the available sorting options.
- **Like and Unlike:** Interact with campus announcements.
- **Access Control:** Restrict announcement publishing to authenticated users.
- **Form Validation:** Validate announcement details and handle invalid inputs.
- **Database Integration:** Store and retrieve announcements using Supabase.
- **Responsive UI:** A clean, card-based interface designed for different screen sizes.

## Technology Stack

- HTML5
- CSS3
- JavaScript
- Tailwind CSS
- Supabase Authentication
- Supabase PostgreSQL Database
- Visual Studio Code
- Live Server

## Project Structure

```text
CampusVoice/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### Prerequisites

- Visual Studio Code
- A modern web browser
- A Supabase project
- The Live Server extension for Visual Studio Code

### Installation and Setup

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Configure the Supabase project URL and publishable/anon key in `script.js`.
4. Ensure the required database tables, authentication settings, and Row Level Security (RLS) policies are configured in Supabase.
5. Open `index.html` using Live Server.
6. Access CampusVoice through the local URL provided by Live Server.

## Database

CampusVoice uses Supabase PostgreSQL to persist application data.

- **`announcements`** — Stores announcement details, event dates, times, and like counts.
- **`announcement_likes`** — Stores user likes associated with individual announcements.

Supabase Authentication and Row Level Security policies help control access to application data.

## Security

- Use only the appropriate publishable/anon key in browser-side code.
- Never expose Supabase secret or service-role keys.
- Configure RLS policies to enforce database access permissions.

## Future Enhancements

- Announcement editing and deletion with role-based permissions.
- Pagination for large numbers of announcements.
- Improved accessibility and mobile usability.
- Deployment for public access.

## Author

**Shreeraksha R**  
Information Science and Engineering  
Dr. Ambedkar Institute of Technology, Bengaluru

---

_CampusVoice — One campus. One voice._
