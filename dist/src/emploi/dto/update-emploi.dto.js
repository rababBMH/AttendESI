"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateEmploiDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_emploi_dto_1 = require("./create-emploi.dto");
class UpdateEmploiDto extends (0, swagger_1.PartialType)(create_emploi_dto_1.CreateEmploiDto) {
}
exports.UpdateEmploiDto = UpdateEmploiDto;
//# sourceMappingURL=update-emploi.dto.js.map