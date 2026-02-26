import { Test, TestingModule } from '@nestjs/testing';
import { AuthProfService } from './auth-prof.service';

describe('AuthProfService', () => {
  let service: AuthProfService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthProfService],
    }).compile();

    service = module.get<AuthProfService>(AuthProfService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
