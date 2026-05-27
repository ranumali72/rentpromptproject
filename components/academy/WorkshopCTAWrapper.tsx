'use client';

import React, { useState } from 'react';
import WorkshopCTA from './WorkshopCTA';
import EnrollModal from './enroll-modal';
import { Workshop } from '@/server/payload-types';

interface WorkshopCTAWrapperProps {
  workshop: Workshop;
}

const WorkshopCTAWrapper = ({ workshop }: WorkshopCTAWrapperProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <WorkshopCTA 
        onEnroll={() => setIsModalOpen(true)}
        title={workshop.title.includes(' ') ? `Ready to Build<br>${workshop.title}?` : `Ready to Build<br>Your First Game?`}
        description={workshop.shortDescription as string || "Join the next cohort and start your journey with AI."}
      />
      
      <EnrollModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        showCancelButton={false}
        workshop={{
          id: workshop.id,
          title: workshop.title,
          pricing: workshop.pricing,
          status: workshop.status,
          registrationOpen: true
        }}
      />
    </>
  );
};

export default WorkshopCTAWrapper;
