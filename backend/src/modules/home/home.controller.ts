import { Request, Response, NextFunction } from 'express';
import { homeService } from './home.service';
import { sendSuccess } from '../../utils/apiResponse';

export class HomeController {
  public async getHomepageData(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await homeService.getHomepageData();
      sendSuccess(res, data, 'Homepage data aggregated successfully');
    } catch (err) {
      next(err);
    }
  }
}

export const homeController = new HomeController();

