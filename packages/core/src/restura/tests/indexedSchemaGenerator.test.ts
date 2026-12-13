import { expect } from 'chai';
import fs from 'fs';
import tmp from 'tmp';
import { createGenerator, type Config } from 'ts-json-schema-generator';
import IndexedSchemaGenerator from '../generators/IndexedSchemaGenerator.js';

const TYPE_NAMES = ['Address', 'Customer', 'Payment', 'Status'];

const SOURCE = `
export interface Address { line1: string; line2?: string; }
export interface Customer { id: number; address: Address; status: Status; tags: string[] | null; }
export type Payment = { type: 'CARD'; token: string } | { type: 'CASH'; amount: number };
export type Status = 'ACTIVE' | 'DISABLED';
`;

describe('IndexedSchemaGenerator', () => {
	let temporaryFile: tmp.FileResult;
	let config: Config;

	before(() => {
		temporaryFile = tmp.fileSync({ postfix: '.ts' });
		fs.writeFileSync(temporaryFile.name, SOURCE);
		config = { path: temporaryFile.name, skipTypeCheck: true };
	});

	after(() => {
		temporaryFile.removeCallback();
	});

	it('should produce the same schemas as the library generator', () => {
		const libraryGenerator = createGenerator(config);
		const indexedGenerator = IndexedSchemaGenerator.fromConfig(config);

		for (const typeName of TYPE_NAMES) {
			expect(JSON.stringify(indexedGenerator.createSchema(typeName))).to.equal(
				JSON.stringify(libraryGenerator.createSchema(typeName))
			);
		}
	});

	it('should scan the source files once however many types are generated', () => {
		const generator = IndexedSchemaGenerator.fromConfig(config);
		const originalAppendTypes = generator['appendTypes'].bind(generator);
		let scanCount = 0;
		generator['appendTypes'] = (...args) => {
			scanCount++;
			originalAppendTypes(...args);
		};

		for (const typeName of TYPE_NAMES) generator.createSchema(typeName);

		expect(scanCount).to.equal(1);
	});

	it('should throw for an unknown type like the library generator', () => {
		const generator = IndexedSchemaGenerator.fromConfig(config);

		expect(() => generator.createSchema('MissingType')).to.throw('MissingType');
	});
});
