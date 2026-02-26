import { Test, TestingModule } from '@nestjs/testing';
import { AuthProfController } from './auth-prof.controller';
import { AuthProfService } from './auth-prof.service';

describe('AuthProfController', () => {
  let controller: AuthProfController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthProfController],
      providers: [AuthProfService],
    }).compile();

    controller = module.get<AuthProfController>(AuthProfController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
