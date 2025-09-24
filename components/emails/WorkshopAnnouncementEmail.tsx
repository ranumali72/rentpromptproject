import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
  render,
} from '@react-email/components';
import * as React from 'react';

interface WorkshopAnnouncementEmailProps {
  userName: string;
  workshopTitle: string;
  workshopSlug: string;
  shortDescription: string;
  startDate: string;
  duration: number;
  mode: string;
  price: number;
  currency: string;
  instructor: string;
  baseUrl: string;
}

export const WorkshopAnnouncementEmail = ({
  userName,
  workshopTitle,
  workshopSlug,
  shortDescription,
  startDate,
  duration,
  mode,
  price,
  currency,
  instructor,
  baseUrl,
}: WorkshopAnnouncementEmailProps) => {
  const formatPrice = price === 0 ? 'FREE' : `${currency === 'INR' ? '₹' : '$'}${price}`;
  const formattedDate = new Date(startDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <Html>
      <Head />
      <Preview>🎓 New Workshop: {workshopTitle} - Enroll Now!</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo Section */}
          <Section style={logoContainer}>
            <Img
              src="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/image.png"
              width="180"
              height="auto"
              alt="RentPrompts"
              style={logo}
              loading="lazy"
            />
          </Section>

          {/* Header */}
          <Section style={headerSection}>
            <Text style={headerText}>🎓 New Workshop Alert!</Text>
          </Section>

          {/* Greeting */}
          <Text style={greeting}>Hi {userName},</Text>
          
          <Text style={paragraph}>
            We&apos;re excited to announce a new workshop that we think you&apos;ll love! 
            Join us for an incredible learning experience.
          </Text>

          {/* Workshop Title */}
          <Text style={workshopTitle}>{workshopTitle}</Text>
          
          <Text style={paragraph}>
            {shortDescription}
          </Text>

          {/* Workshop Details */}
          <Section style={detailsSection}>
            <Text style={detailsHeader}>Workshop Details</Text>
            
            <Text style={detailItem}>
              <strong>📅 Date & Time:</strong> {formattedDate}
            </Text>
            <Text style={detailItem}>
              <strong>⏱️ Duration:</strong> {duration} hours
            </Text>
            <Text style={detailItem}>
              <strong>💻 Mode:</strong> {mode}
            </Text>
            <Text style={detailItem}>
              <strong>👨‍🏫 Instructor:</strong> {instructor}
            </Text>
            <Text style={detailItem}>
              <strong>💰 Price:</strong> <span style={priceStyle}>{formatPrice}</span>
            </Text>
          </Section>

          {/* Action Button */}
          <Section style={btnContainer}>
            <Button style={button} href={`${baseUrl}/academy/workshop/${workshopSlug}`}>
              🚀 Enroll Now
            </Button>
          </Section>

          {/* Urgency Message */}
          <Section style={urgencySection}>
            <Text style={urgencyText}>
              ⚡ <strong>Limited Seats Available!</strong> Register early to secure your spot.
            </Text>
          </Section>

          {/* Signature */}
          <Text style={paragraph}>
            Best regards,
            <br />
            The RentPrompts Team
          </Text>

          <Hr style={hr} />

          {/* Footer */}
          <Text style={footer}>
            You&apos;re receiving this because you&apos;re part of our amazing community.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export const WorkshopAnnouncementEmailHtml = (props: WorkshopAnnouncementEmailProps) =>
  render(<WorkshopAnnouncementEmail {...props} />, { pretty: true });

/* Styling */
const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: '40px 0',
};

const container = {
  margin: '0 auto',
  backgroundColor: '#ffffff',
  padding: '0',
  borderRadius: '12px',
  boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
  maxWidth: '600px',
  overflow: 'hidden' as const,
};

const logoContainer = {
  textAlign: 'center' as const,
  padding: '32px',
  backgroundColor: '#ffffff',
};

const logo = {
  margin: '0 auto',
  display: 'block',
};

const headerSection = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  padding: '24px',
  textAlign: 'center' as const,
};

const headerText = {
  color: '#ffffff',
  fontSize: '24px',
  fontWeight: '600',
  margin: '0',
};

const greeting = {
  fontSize: '16px',
  color: '#374151',
  margin: '24px 32px 16px',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '16px 32px',
  color: '#4B5563',
};

const workshopTitle = {
  fontSize: '22px',
  fontWeight: '600',
  color: '#111827',
  margin: '24px 32px 16px',
  lineHeight: '28px',
};

const detailsSection = {
  backgroundColor: '#F8FAFC',
  margin: '24px 32px',
  padding: '24px',
  borderRadius: '12px',
  borderLeft: '4px solid #667eea',
};

const detailsHeader = {
  fontSize: '18px',
  fontWeight: '600',
  color: '#1F2937',
  margin: '0 0 16px 0',
};

const detailItem = {
  fontSize: '15px',
  color: '#4B5563',
  margin: '8px 0',
  lineHeight: '20px',
};

const priceStyle = {
  fontSize: '18px',
  fontWeight: '600',
  color: '#667eea',
};

const btnContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  padding: '16px 32px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
};

const urgencySection = {
  backgroundColor: '#FEF3C7',
  margin: '24px 32px',
  padding: '16px',
  borderRadius: '8px',
  borderLeft: '4px solid #F59E0B',
};

const urgencyText = {
  fontSize: '14px',
  color: '#92400E',
  margin: '0',
};

const hr = {
  border: '1px solid #eaeaea',
  margin: '32px 0',
};

const footer = {
  color: '#8898aa',
  fontSize: '12px',
  textAlign: 'center' as const,
  margin: '20px 32px',
};
