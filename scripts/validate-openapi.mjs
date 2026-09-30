import SwaggerParser from '@apidevtools/swagger-parser';

const specification = process.argv[2] ?? 'contracts/openapi/api.yaml';
const api = await SwaggerParser.validate(specification);
console.log(`Validated OpenAPI ${api.openapi} document: ${api.info.title} ${api.info.version}`);
