'use client';

import React from 'react';
import { Workshop, Media } from '../../../server/payload-types';
import { Card, CardContent } from '../card';
import { CheckCircle, BookOpen, Target } from 'lucide-react';

interface WorkshopDetailsSectionProps {
  workshop: Workshop;
}

const WorkshopDetailsSection: React.FC<WorkshopDetailsSectionProps> = ({ workshop }) => {
  const getInstructorImage = (): string => {
    if (workshop.instructor?.image) {
      if (typeof workshop.instructor.image === 'object') {
        const imageObj = workshop.instructor.image as Media;
        return imageObj.url || '';
      }
    }
    return '';
  };

  const renderRichText = (content: any) => {
    if (!content || !Array.isArray(content)) return null;

    return (
      <div className="prose prose-lg prose-invert text-muted-foreground max-w-none space-y-4">
        {content.map((node: any, index: number) => {
          const nodeType = node.type || 'paragraph'; // Default to paragraph if type is missing

          switch (nodeType) {
            case 'h1':
            case 'h2':
            case 'h3':
              const Tag = nodeType as keyof JSX.IntrinsicElements;
              return <Tag key={index}>{node.children.map((child: any) => child.text).join('')}</Tag>;

            case 'paragraph':
            case 'p':
              return (
                <p key={index}>
                  {node.children.map((child: any, childIndex: number) => {
                    let element = <span key={childIndex}>{child.text}</span>;
                    if (child.bold) element = <strong>{element}</strong>;
                    if (child.italic) element = <em>{element}</em>;
                    if (child.underline) element = <u>{element}</u>;
                    return element;
                  })}
                </p>
              );

            case 'ul':
              return (
                <ul key={index} className="list-disc pl-6 space-y-2">
                  {node.children.map((li: any, liIndex: number) => (
                    <li key={liIndex}>
                      {li.children.map((child: any, childIndex: number) => {
                        let element = <span key={childIndex}>{child.text}</span>;
                        if (child.bold) element = <strong>{element}</strong>;
                        if (child.italic) element = <em>{element}</em>;
                        if (child.underline) element = <u>{element}</u>;
                        return element;
                      })}
                    </li>
                  ))}
                </ul>
              );

            default:
              // Fallback for nodes without a type but with children (likely paragraphs)
              if (node.children) {
                return (
                  <p key={index}>
                    {node.children.map((child: any, childIndex: number) => {
                      let element = <span key={childIndex}>{child.text}</span>;
                      if (child.bold) element = <strong>{element}</strong>;
                      if (child.italic) element = <em>{element}</em>;
                      if (child.underline) element = <u>{element}</u>;
                      return element;
                    })}
                  </p>
                );
              }
              return null;
          }
        })}
      </div>
    );
  };

  const getOnlinePlatform = (): string => {
    const platform = (workshop as any)?.onlineDetails?.platform?.trim();
    return platform || 'RentPrompts Platform';
  };

  return (
    <div className="bg-background py-16">
      <div className="max-w-6xl mx-auto px-6 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Description */}
            {workshop.description && (
              <section className="text-left space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-4xl font-bold text-secondary-foreground">About This Workshop</h2>
                  </div>
                  <div className="w-20 h-1 bg-primary rounded-full"></div>
                </div>
                
                <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 shadow-lg">
                  <CardContent className="p-8">
                    <div className="text-lg text-muted-foreground leading-relaxed font-medium space-y-4">
                      {renderRichText(workshop.description)}
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* What to Expect */}
            {workshop.whatToExpect && workshop.whatToExpect.length > 0 && (
              <section className="space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                    <h2 className="text-4xl font-bold text-secondary-foreground">What You&#39;ll Learn</h2>
                  </div>
                  <div className="w-20 h-1 bg-green-500 rounded-full"></div>
                </div>

                <Card className="border-0 bg-gradient-to-br from-card/80 to-card/40 shadow-lg">
                  <CardContent className="p-10">
                    <div className="grid md:grid-cols-2 gap-8 gap-x-20">
                      {workshop.whatToExpect.map((item: any, index: number) => (
                        <div key={index} className="flex items-start gap-4 group">
                          <div className="w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/20 transition-colors">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          </div>
                          <p className="text-muted-foreground leading-relaxed font-medium text-lg group-hover:text-foreground transition-colors">
                            {item.point}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* Prerequisites */}
            {workshop.prerequisites && (
              <section className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                      <Target className="w-5 h-5 text-secondary-foreground" />
                    </div>
                    <h2 className="text-3xl font-bold text-secondary-foreground">Prerequisites</h2>
                  </div>
                  <div className="w-16 h-1 bg-accent/80 rounded-full"></div>
                </div>

                <Card className="border-0 bg-card shadow-md">
                  <CardContent className="p-8">
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 group">
                        <div className="w-8 h-8 bg-accent/80 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-accent transition-colors">
                          <Target className="w-4 h-4 text-secondary-foreground" />
                        </div>
                        <p className="text-muted-foreground leading-relaxed font-medium text-lg group-hover:text-foreground transition-colors">
                          {workshop.prerequisites}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-8">
              
              {/* Instructor Info */}
              {workshop.instructor && (
                <div className="bg-gradient-to-br from-card to-card/80 border border-border rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                  <h3 className="text-xl font-bold text-foreground mb-4">Your Instructor</h3>
                  
                  <div className="flex items-start gap-4">
                    {getInstructorImage() ? (
                      <img
                        src={getInstructorImage()}
                        alt={workshop.instructor.name}
                        className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/20"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center ring-2 ring-primary/20">
                        <span className="text-primary text-xl font-bold">
                          {workshop.instructor.name?.charAt(0) || 'I'}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground mb-1 text-lg">
                        {workshop.instructor.name || 'Expert Instructor'}
                      </h4>
                      
                      {workshop.instructor.credentials && (
                        <p className="text-sm text-muted-foreground mb-2 font-medium">
                          {workshop.instructor.credentials}
                        </p>
                      )}
                      
                      {workshop.instructor.bio && (
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {workshop.instructor.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Workshop Info */}
              <div className="bg-gradient-to-br from-card to-card/80 border border-border rounded-xl p-6 shadow-lg">
                <h3 className="text-xl font-bold text-foreground mb-4">Workshop Details</h3>
                
                <div className="space-y-4">
                  {workshop.schedule?.duration && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Duration</span>
                      <span className="font-medium">
                        {workshop.schedule.duration < 24 
                          ? `${workshop.schedule.duration} hours`
                          : `${Math.round(workshop.schedule.duration / 24)} days`
                        }
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Mode</span>
                    <span className="font-medium capitalize">{workshop.mode || 'Online'}</span>
                  </div>
                  
                  {workshop.capacity?.maxParticipants && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Max Participants</span>
                      <span className="font-medium">{workshop.capacity.maxParticipants}</span>
                    </div>
                  )}
                  
                  {workshop.certificateProvided && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Certificate</span>
                      <span className="font-medium text-green-600">✓ Provided</span>
                    </div>
                  )}
                  
                  {workshop.recordingAvailable && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Recording</span>
                      <span className="font-medium text-green-600">✓ Available</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Details for Offline/Hybrid */}
              {(workshop.mode === 'offline' || workshop.mode === 'hybrid') && workshop.location && (
                <div className="bg-gradient-to-br from-card to-card/80 border border-border rounded-xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-foreground mb-4">Location</h3>
                  
                  <div className="space-y-2">
                    {workshop.location.venue && (
                      <div>
                        <span className="font-medium">{workshop.location.venue}</span>
                      </div>
                    )}
                    
                    {workshop.location.address && (
                      <div className="text-muted-foreground">
                        {workshop.location.address}
                      </div>
                    )}
                    
                    {workshop.location.city && (
                      <div className="text-muted-foreground">
                        {workshop.location.city}
                        {workshop.location.state && `, ${workshop.location.state}`}
                      </div>
                    )}
                    
                    {workshop.location.landmarks && (
                      <div className="text-sm text-muted-foreground mt-2">
                        <strong>Nearby:</strong> {workshop.location.landmarks}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Online Details for Online/Hybrid */}
              {(workshop.mode === 'online' || workshop.mode === 'hybrid') && (
                <div className="bg-gradient-to-br from-card to-card/80 border border-border rounded-xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-foreground mb-4">Online Access</h3>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Platform</span>
                      <span className="font-medium">{getOnlinePlatform()}</span>
                    </div>
                    
                    <div className="text-sm text-muted-foreground mt-4">
                      Meeting details will be shared with enrolled participants closer to the workshop date.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkshopDetailsSection;
