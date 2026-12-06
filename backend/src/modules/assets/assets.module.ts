import { Module } from '@nestjs/common';
import { AssetsService } from './assets.service';
import { AssetsController } from './assets.controller';
import { AssetRequestsService } from './asset-requests.service';
import { AssetRequestsController } from './asset-requests.controller';

@Module({
  controllers: [AssetsController, AssetRequestsController],
  providers: [AssetsService, AssetRequestsService],
  exports: [AssetsService, AssetRequestsService],
})
export class AssetsModule {}
