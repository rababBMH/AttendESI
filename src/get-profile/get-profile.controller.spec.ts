import { Test, TestingModule } from '@nestjs/testing';
import { GetProfileController } from './get-profile.controller';
import { GetProfileService } from './get-profile.service';

describe('GetProfileController', () => {
  let controller: GetProfileController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GetProfileController],
      providers: [GetProfileService],
    }).compile();

    controller = module.get<GetProfileController>(GetProfileController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
