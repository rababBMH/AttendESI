import { Test, TestingModule } from '@nestjs/testing';
import { AuthServiceDeScolariteController } from './auth-service_de_scolarite.controller';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';

describe('AuthServiceDeScolariteController', () => {
  let controller: AuthServiceDeScolariteController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthServiceDeScolariteController],
      providers: [AuthServiceDeScolariteService],
    }).compile();

    controller = module.get<AuthServiceDeScolariteController>(AuthServiceDeScolariteController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
