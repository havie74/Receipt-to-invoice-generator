# Overview

This is a Receipt to Invoice Generator application built with a full-stack TypeScript architecture. The application allows users to upload receipt images, uses AI to extract data from the receipts, and converts that data into professional invoices with PDF generation capabilities. The system features a preview screen for data verification, customizable address fields, and precise tax calculations. The system combines modern frontend technologies with a robust backend API and AI-powered image analysis.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern component-based UI framework
- **Vite**: Fast build tool and development server with hot module replacement
- **shadcn/ui + Radix UI**: Comprehensive component library providing accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **React Hook Form**: Form state management with Zod validation
- **TanStack Query**: Server state management for API calls and caching
- **Wouter**: Lightweight client-side routing
- **React PDF**: PDF generation and viewing capabilities

## Backend Architecture
- **Express.js**: RESTful API server with TypeScript
- **Drizzle ORM**: Type-safe database ORM with PostgreSQL dialect
- **Multer**: File upload handling middleware for receipt images
- **Session-based Architecture**: Stateless API with memory storage fallback

## Database Design
- **PostgreSQL**: Primary database with Neon serverless hosting
- **Two-table Schema**:
  - `invoices`: Main invoice records with metadata, addresses, dates, and totals
  - `invoice_items`: Line items linked to invoices via foreign key
- **Recent Schema Updates**: Added `our_address` and `invoice_date` fields for enhanced invoice customization
- **Drizzle Migrations**: Schema versioning with direct SQL updates for new columns

## AI Integration
- **Anthropic Claude**: Latest Claude-3.5-Sonnet model for receipt OCR
- **Image Processing**: Base64 image encoding for API transmission
- **Structured Data Extraction**: JSON response parsing for invoice items, totals, and tax calculations

## File Upload System
- **5MB File Size Limit**: Prevents abuse while supporting high-quality receipt images
- **In-memory Processing**: Files processed without disk storage
- **Base64 Conversion**: Images converted for database storage and AI analysis

## State Management
- **Form State**: React Hook Form with Zod schema validation and custom tax rate handling
- **Server State**: TanStack Query for API caching and synchronization
- **Preview State**: Multi-step form flow with receipt verification before invoice editing
- **Local Storage**: Client-side persistence for user preferences and tax rate precision

## Security Considerations
- **Input Validation**: Zod schemas for all API inputs
- **File Type Restrictions**: Multer configuration for image-only uploads
- **Error Handling**: Comprehensive error boundaries and API error responses

## Development Environment
- **Hot Reload**: Vite development server with instant updates
- **TypeScript**: End-to-end type safety from database to UI
- **Path Aliases**: Simplified imports with `@/` and `@shared/` mappings
- **ESM Modules**: Modern JavaScript module system throughout

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Environment Variables**: `DATABASE_URL` for database connection

## AI Services
- **Anthropic API**: Claude-3.5-Sonnet for receipt text extraction
- **Environment Variables**: `ANTHROPIC_API_KEY` for authentication

## UI Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible components
- **Lucide Icons**: Consistent icon system for UI elements
- **shadcn/ui**: Pre-styled component layer over Radix primitives

## Development Tools
- **ESBuild**: Fast bundling for production builds
- **TSX**: TypeScript execution for development server
- **PostCSS**: CSS processing with Tailwind integration

## Storage Strategy
- **Memory Storage**: Fallback for development/testing without database
- **Database Storage**: Production-ready with PostgreSQL for persistence
- **Image Storage**: Base64 encoding in database fields