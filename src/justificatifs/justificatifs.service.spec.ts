import { Test, TestingModule } from '@nestjs/testing';
import { JustificatifsService } from './justificatifs.service';

describe('JustificatifsService', () => {
  let service: JustificatifsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JustificatifsService],
    }).compile();

    service = module.get<JustificatifsService>(JustificatifsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
