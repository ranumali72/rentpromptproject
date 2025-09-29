import { FieldHook } from "payload/types";

export const validateWorkshopDates: FieldHook = async ({ data, operation, req }) => {
  if (operation === 'create' || operation === 'update') {
    const schedule = data?.schedule;
    
    if (schedule?.startDate && schedule?.endDate) {
      const startDate = new Date(schedule.startDate);
      const endDate = new Date(schedule.endDate);
      const now = new Date();

      // Validate start date is not in the past (allow same day)
      if (startDate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        throw new Error('Workshop start date cannot be in the past');
      }

      // Validate end date is after start date
      if (endDate <= startDate) {
        throw new Error('Workshop end date must be after start date');
      }

      // Validate duration matches the date difference
      if (schedule.duration) {
        const calculatedDurationMs = endDate.getTime() - startDate.getTime();
        const calculatedDurationHours = calculatedDurationMs / (1000 * 60 * 60);
        const providedDuration = parseFloat(schedule.duration);
        
        // Allow 30 minutes tolerance
        if (Math.abs(calculatedDurationHours - providedDuration) > 0.5) {
          throw new Error('Duration does not match the difference between start and end dates');
        }
      }
    }

    // Validate early bird deadline
    const pricing = data?.pricing;
    if (pricing?.earlyBirdPrice && pricing?.earlyBirdDeadline) {
      const earlyBirdDeadline = new Date(pricing.earlyBirdDeadline);
      const startDate = new Date(schedule?.startDate);
      
      if (earlyBirdDeadline >= startDate) {
        throw new Error('Early bird deadline must be before workshop start date');
      }
    }

    // Validate registration deadline
    if (data?.registrationDeadline && schedule?.startDate) {
      const registrationDeadline = new Date(data.registrationDeadline);
      const startDate = new Date(schedule.startDate);
      
      if (registrationDeadline >= startDate) {
        throw new Error('Registration deadline must be before workshop start date');
      }
    }

    // Validate capacity
    const capacity = data?.capacity;
    if (capacity?.minParticipants && capacity?.maxParticipants) {
      if (capacity.minParticipants > capacity.maxParticipants) {
        throw new Error('Minimum participants cannot be greater than maximum participants');
      }
    }
  }

  return data;
};
