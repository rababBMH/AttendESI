import { Test, TestingModule } from '@nestjs/testing';
import { ScolariteFunctionController } from './scolarite-function.controller';
import { ScolariteFunctionService } from './scolarite-function.service';

describe('ScolariteFunctionController', () => {
  let controller: ScolariteFunctionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScolariteFunctionController],
      providers: [ScolariteFunctionService],
    }).compile();

    controller = module.get<ScolariteFunctionController>(ScolariteFunctionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
