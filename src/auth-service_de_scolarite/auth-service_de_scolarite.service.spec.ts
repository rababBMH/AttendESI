import { Test, TestingModule } from '@nestjs/testing';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';

describe('AuthServiceDeScolariteService', () => {
  let service: AuthServiceDeScolariteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthServiceDeScolariteService],
    }).compile();

    service = module.get<AuthServiceDeScolariteService>(AuthServiceDeScolariteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
