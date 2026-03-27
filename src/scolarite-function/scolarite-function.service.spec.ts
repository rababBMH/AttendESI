import { Test, TestingModule } from '@nestjs/testing';
import { ScolariteFunctionService } from './scolarite-function.service';

describe('ScolariteFunctionService', () => {
  let service: ScolariteFunctionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ScolariteFunctionService],
    }).compile();

    service = module.get<ScolariteFunctionService>(ScolariteFunctionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
