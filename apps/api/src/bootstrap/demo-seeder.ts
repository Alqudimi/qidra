import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { APP_CONFIG, CLOCK, ID_GENERATOR, SUBMISSION_REPOSITORY } from '../application/tokens';
import type { Clock, IdGenerator } from '../application/ports';
import type { AppConfig } from '../config/config.provider';
import type { SubmissionRepository } from '../domain/repositories';
import { seedDemoData } from './demo-data';

/**
 * بذر وصفات مجتمعية تجريبية عند أول إقلاع فقط (قاعدة الإرسالات فارغة)
 * حتى تظهر واجهة المجتمع حيّة فورًا في بيئة التطوير — كل بذر موسوم بتجريبي.
 */
@Injectable()
export class DemoSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(DemoSeeder.name);

  constructor(
    @Inject(APP_CONFIG)
    private readonly config: AppConfig,
    @Inject(SUBMISSION_REPOSITORY)
    private readonly submissions: SubmissionRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
    @Inject(ID_GENERATOR)
    private readonly ids: IdGenerator,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.SEED_DEMO) {
      return;
    }
    const count = await this.submissions.count();
    if (count > 0) {
      return;
    }
    const result = await seedDemoData({
      submissions: this.submissions,
      clock: this.clock,
      ids: this.ids,
    });
    this.logger.log(
      `زُرعت بيانات تجريبية (موسومة DEMO): ${result.submissions} وصفة مجتمعية — ${result.approved} معتمدة و${result.pending} بانتظار المراجعة`,
    );
  }
}
