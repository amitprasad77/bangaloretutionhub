# Bangalore Tuition Hub

A comprehensive home tutoring platform for Bangalore, connecting parents with verified tutors for personalized education.

## Features

- 🎯 **Smart Tutor Matching** - Find tutors by subject, board, area, and experience
- 📍 **Geolocation-based Search** - Distance calculation for nearby tutors
- 📅 **Demo Class Booking** - Free first demo, easy scheduling
- 💳 **Multiple Payment Options** - Razorpay & Stripe integration
- 📊 **Comprehensive Dashboards** - For parents, tutors, and admins
- 🔍 **SEO Optimized** - Dynamic pages for subjects and areas
- 🔐 **Secure Authentication** - Supabase Auth with role-based access
- 📱 **Responsive Design** - Mobile-first approach

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Authentication**: Supabase Auth
- **Payments**: Razorpay + Stripe
- **Storage**: Supabase Storage
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account
- Razorpay account (for Indian payments)
- Stripe account (for international payments)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd bangalore-tuition-hub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Project Settings → API
   - Copy your project URL and anon key

4. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your credentials:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   
   # Database (from Supabase Settings → Database)
   DATABASE_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
   
   # App URL
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

5. **Set up the database**
   ```bash
   # Push the Prisma schema to Supabase
   npm run db:push
   
   # Seed initial data (areas, subjects, pricing, FAQs)
   npm run db:seed
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Payment Gateway Setup (Optional for MVP)

**Razorpay:**
1. Sign up at [razorpay.com](https://razorpay.com)
2. Get API keys from Dashboard → Settings → API Keys
3. Add to `.env.local`:
   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=your-key-id
   RAZORPAY_KEY_SECRET=your-key-secret
   ```

**Stripe:**
1. Sign up at [stripe.com](https://stripe.com)
2. Get API keys from Developers → API keys
3. Add to `.env.local`:
   ```env
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your-publishable-key
   STRIPE_SECRET_KEY=your-secret-key
   ```

## Project Structure

```
bangalore-tuition-hub/
├── app/                    # Next.js App Router
│   ├── (public)/          # Public pages
│   ├── (auth)/            # Authentication pages
│   ├── (parent)/          # Parent dashboard
│   ├── (tutor)/           # Tutor dashboard
│   ├── (admin)/           # Admin panel
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── layout/           # Layout components
│   ├── home/             # Homepage sections
│   └── forms/            # Form components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase clients
│   ├── prisma.ts         # Prisma client
│   ├── geo.ts            # Geolocation utilities
│   └── payments/         # Payment integrations
├── prisma/               # Database schema & migrations
│   ├── schema.prisma     # Prisma schema
│   └── seed.ts           # Seed data
└── types/                # TypeScript types
```

## Database Schema

Key models:
- **User** - Base authentication
- **ParentProfile** & **TutorProfile** - User profiles
- **Student** - Student information
- **Enquiry** - Parent enquiries for tutors
- **EnquiryTutorMatch** - Demo class scheduling
- **Booking** - Confirmed tuition bookings
- **Class** - Individual class sessions
- **Payment** - Payment tracking
- **Review** - Tutor reviews
- **Area** - Bangalore localities with coordinates
- **Subject** - Subject master data
- **PricingPlan** - Dynamic pricing

## Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema changes to database
npm run db:seed      # Seed database with initial data
npm run db:studio    # Open Prisma Studio (database GUI)
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

Your app will be live at `your-project.vercel.app`

### Custom Domain

1. Buy a domain (e.g., from Namecheap, GoDaddy)
2. Add domain in Vercel project settings
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` in environment variables

## Roadmap

- [x] Project setup and database design
- [x] Authentication system
- [x] Homepage and public pages
- [ ] Tutor search and filtering
- [ ] Enquiry and booking flow
- [ ] Parent dashboard
- [ ] Tutor dashboard
- [ ] Admin panel
- [ ] Payment integration
- [ ] SEO optimization
- [ ] Email notifications
- [ ] Real-time chat
- [ ] Mobile app (React Native)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is proprietary and confidential.

## Support

For support, email bangaloretuitionhub@gmail.com or call +91 75258 64470 / +91 62011 67558
