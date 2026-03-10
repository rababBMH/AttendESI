import { Test, TestingModule } from '@nestjs/testing';
import { ContacterAdminController } from './contacter-admin.controller';
import { ContacterAdminService } from './contacter-admin.service';

describe('ContacterAdminController', () => {
  let controller: ContacterAdminController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ContacterAdminController],
      providers: [ContacterAdminService],
    }).compile();

    controller = module.get<ContacterAdminController>(ContacterAdminController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
