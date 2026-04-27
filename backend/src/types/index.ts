import { Request } from 'express';

export interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string;
  createdAt: Date;
}

export interface Prospect {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  company?: string;
  title?: string;
  linkedinUrl?: string;
  source?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Campaign {
  id: string;
  tenantId: string;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  templates: EmailTemplate[];
  sequence: SequenceStep[];
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailTemplate {
  id: string;
  subject: string;
  body: string;
  personalizationFields?: string[];
}

export interface SequenceStep {
  stepNumber: number;
  templateId: string;
  delayDays: number;
  condition?: 'always' | 'if_not_replied' | 'if_replied';
}

export interface OutreachEvent {
  id: string;
  campaignId: string;
  prospectId: string;
  type: 'sent' | 'opened' | 'replied' | 'bounced' | 'clicked';
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface TenantContext {
  tenantId: string;
  plan: 'free' | 'pro' | 'enterprise';
  limits: {
    prospects: number;
    emailsPerMonth: number;
    users: number;
  };
}

// Express request with tenant context
export interface AuthenticatedRequest extends Request {
  tenantId: string;
  user?: User;
}
