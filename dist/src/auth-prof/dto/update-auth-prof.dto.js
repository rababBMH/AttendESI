"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateAuthProfDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_auth_prof_dto_1 = require("./create-auth-prof.dto");
class UpdateAuthProfDto extends (0, swagger_1.PartialType)(create_auth_prof_dto_1.CreateAuthProfDto) {
}
exports.UpdateAuthProfDto = UpdateAuthProfDto;
//# sourceMappingURL=update-auth-prof.dto.js.map