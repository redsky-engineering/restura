import {
	createFormatter,
	createParser,
	createProgram,
	DEFAULT_CONFIG,
	SchemaGenerator,
	type CompletedConfig,
	type Config
} from 'ts-json-schema-generator';
import type { Node } from 'typescript';

/**
 * The base class rescans every project file each time it looks up a type by name, so generating a schema
 * per type costs (types x source size). This scans the project files once and reuses the result.
 */
export default class IndexedSchemaGenerator extends SchemaGenerator {
	private projectTypes?: Map<string, Node>;

	static fromConfig(config: Config): IndexedSchemaGenerator {
		const completedConfig: CompletedConfig = { ...DEFAULT_CONFIG, ...config };
		const program = createProgram(completedConfig);
		return new IndexedSchemaGenerator(
			program,
			createParser(program, completedConfig),
			createFormatter(completedConfig),
			completedConfig
		);
	}

	protected override findNamedNode(fullName: string): Node {
		return this.getProjectTypes().get(fullName) ?? super.findNamedNode(fullName);
	}

	private getProjectTypes(): Map<string, Node> {
		if (!this.projectTypes) {
			this.projectTypes = new Map();
			this.appendTypes(this.partitionFiles().projectFiles, this.program.getTypeChecker(), this.projectTypes);
		}
		return this.projectTypes;
	}
}
