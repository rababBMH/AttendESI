import { Test, TestingModule } from '@nestjs/testing';
import { JustificatifsController } from './justificatifs.controller';
import { JustificatifsService } from './justificatifs.service';

describe('JustificatifsController', () => {
  let controller: JustificatifsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JustificatifsController],
      providers: [JustificatifsService],
    }).compile();

    controller = module.get<JustificatifsController>(JustificatifsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
