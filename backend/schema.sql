-- Climb Database Schema
-- Multi-tenant with Row Level Security (RLS)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TENANTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  plan VARCHAR(50) DEFAULT 'free', -- free, pro, enterprise
  limits JSONB DEFAULT '{"prospects": 100, "emailsPerMonth": 500, "users": 1}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(50) DEFAULT 'member', -- admin, member
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

-- ============================================
-- PROSPECTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS prospects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  title VARCHAR(255),
  linkedin_url VARCHAR(500),
  source VARCHAR(100), -- manual, import, api, enrichment
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for tenant-scoped queries
CREATE INDEX IF NOT EXISTS idx_prospects_tenant ON prospects(tenant_id);
CREATE INDEX IF NOT EXISTS idx_prospects_email ON prospects(email);

-- ============================================
-- CAMPAIGNS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'draft', -- draft, active, paused, completed
  templates JSONB DEFAULT '[]', -- Array of email templates
  sequence JSONB DEFAULT '[]', -- Array of sequence steps
  stats JSONB DEFAULT '{"sent": 0, "opened": 0, "replied": 0, "bounced": 0}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for tenant-scoped queries
CREATE INDEX IF NOT EXISTS idx_campaigns_tenant ON campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);

-- ============================================
-- CAMPAIGN_PROSPECTS (Join Table)
-- ============================================
CREATE TABLE IF NOT EXISTS campaign_prospects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  prospect_id UUID NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed, opted_out
  current_step INTEGER DEFAULT 1,
  last_contacted_at TIMESTAMP WITH TIME ZONE,
  next_contact_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(campaign_id, prospect_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_prospects_campaign ON campaign_prospects(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_prospects_prospect ON campaign_prospects(prospect_id);
CREATE INDEX IF NOT EXISTS idx_campaign_prospects_status ON campaign_prospects(status);

-- ============================================
-- OUTREACH_EVENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS outreach_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  prospect_id UUID NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- sent, opened, clicked, replied, bounced, opted_out
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_outreach_events_campaign ON outreach_events(campaign_id);
CREATE INDEX IF NOT EXISTS idx_outreach_events_prospect ON outreach_events(prospect_id);
CREATE INDEX IF NOT EXISTS idx_outreach_events_type ON outreach_events(type);
CREATE INDEX IF NOT EXISTS idx_outreach_events_timestamp ON outreach_events(timestamp DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_events ENABLE ROW LEVEL SECURITY;

-- Create a function to get current tenant ID from request context
-- This is set by the backend via SET LOCAL app.current_tenant_id
CREATE OR REPLACE FUNCTION current_tenant_id() RETURNS UUID AS $$
BEGIN
  RETURN NULLIF(current_setting('app.current_tenant_id', TRUE), '')::UUID;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies for tenants
CREATE POLICY tenant_isolation ON tenants
  USING (id = current_tenant_id());

-- RLS Policies for users
CREATE POLICY tenant_isolation_users ON users
  USING (tenant_id = current_tenant_id());

-- RLS Policies for prospects
CREATE POLICY tenant_isolation_prospects ON prospects
  USING (tenant_id = current_tenant_id());

-- RLS Policies for campaigns
CREATE POLICY tenant_isolation_campaigns ON campaigns
  USING (tenant_id = current_tenant_id());

-- RLS Policies for campaign_prospects
CREATE POLICY tenant_isolation_campaign_prospects ON campaign_prospects
  USING (
    campaign_id IN (
      SELECT id FROM campaigns WHERE tenant_id = current_tenant_id()
    )
  );

-- RLS Policies for outreach_events
CREATE POLICY tenant_isolation_outreach_events ON outreach_events
  USING (
    campaign_id IN (
      SELECT id FROM campaigns WHERE tenant_id = current_tenant_id()
    )
  );

-- ============================================
-- SEED DATA (Development Only)
-- ============================================
-- Run this only in dev environments
-- INSERT INTO tenants (id, name, plan) VALUES ('00000000-0000-0000-0000-000000000001', 'Demo Tenant', 'pro');
