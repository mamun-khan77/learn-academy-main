import { Request, Response, NextFunction } from 'express';
import { testimonialsService } from './testimonials.service';
import { sendSuccess } from '../../utils/apiResponse';
import { HttpStatus } from '../../constants/httpStatusCodes';

export class TestimonialsController {
  // Public: Get approved testimonials
  public async getApprovedTestimonials(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { testimonials, pagination } = await testimonialsService.getApprovedTestimonials(req.query as any);
      sendSuccess(res, testimonials, 'Testimonials retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Get all testimonials (including unapproved)
  public async getAllTestimonialsAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { testimonials, pagination } = await testimonialsService.getAllTestimonialsAdmin(req.query as any);
      sendSuccess(res, testimonials, 'Admin testimonials retrieved successfully', HttpStatus.OK, pagination);
    } catch (err) {
      next(err);
    }
  }

  // Public / Student: Submit testimonial (defaults to unapproved)
  public async submitTestimonial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await testimonialsService.submitTestimonial(req.body);
      sendSuccess(res, result, 'Testimonial submitted successfully for review', HttpStatus.CREATED);
    } catch (err) {
      next(err);
    }
  }

  // Admin: Approve testimonial
  public async approveTestimonial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await testimonialsService.setApprovalStatus(req.params.id, true);
      sendSuccess(res, result, 'Testimonial approved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Reject / Unapprove testimonial
  public async rejectTestimonial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await testimonialsService.setApprovalStatus(req.params.id, false);
      sendSuccess(res, result, 'Testimonial unapproved successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Toggle feature
  public async toggleFeature(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { isFeatured } = req.body;
      const result = await testimonialsService.setFeaturedStatus(req.params.id, Boolean(isFeatured));
      sendSuccess(res, result, 'Testimonial feature status updated successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Update full testimonial
  public async updateTestimonial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await testimonialsService.updateTestimonial(req.params.id, req.body);
      sendSuccess(res, result, 'Testimonial updated successfully');
    } catch (err) {
      next(err);
    }
  }

  // Admin: Delete testimonial
  public async deleteTestimonial(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await testimonialsService.deleteTestimonial(req.params.id);
      sendSuccess(res, result, 'Testimonial deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

export const testimonialsController = new TestimonialsController();

