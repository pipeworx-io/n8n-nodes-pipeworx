import type {
	IDataObject,
	JsonObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://gateway.pipeworx.io';

export class Pipeworx implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Pipeworx',
		name: 'pipeworx',
		icon: { light: 'file:pipeworx.svg', dark: 'file:pipeworx.dark.svg' },
		group: ['input'],
		version: [1],
		subtitle: '={{$parameter["operation"]}}',
		description: 'Ask questions and call tools on the Pipeworx live-data gateway',
		defaults: {
			name: 'Pipeworx',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'pipeworxApi',
				required: false,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Ask',
						value: 'ask',
						description: 'Ask a natural-language question and get a cited answer',
						action: 'Ask a question',
					},
					{
						name: 'Call Tool',
						value: 'callTool',
						description: 'Call one Pipeworx tool directly with JSON arguments',
						action: 'Call a tool',
					},
					{
						name: 'Discover Tools',
						value: 'discoverTools',
						description: 'Search the tool catalog',
						action: 'Discover tools',
					},
				],
				default: 'ask',
			},
			{
				displayName: 'Question',
				name: 'question',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'e.g. Apple latest 10-K revenue',
				description: 'The question in natural language',
				displayOptions: { show: { operation: ['ask'] } },
			},
			{
				displayName: 'Search Query',
				name: 'q',
				type: 'string',
				default: '',
				description: 'Keywords to search the tool catalog. Leave empty to browse.',
				displayOptions: { show: { operation: ['discoverTools'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: { show: { operation: ['discoverTools'] } },
			},
			{
				displayName: 'Tool Name',
				name: 'toolName',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'e.g. weather_get_forecast',
				description: 'Exact tool name, as returned by Discover Tools',
				displayOptions: { show: { operation: ['callTool'] } },
			},
			{
				displayName: 'Arguments (JSON)',
				name: 'arguments',
				type: 'json',
				default: '{}',
				description: "The tool's own arguments object",
				displayOptions: { show: { operation: ['callTool'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const operation = this.getNodeParameter('operation', itemIndex) as string;
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: BASE_URL,
					json: true,
				};

				if (operation === 'ask') {
					options.method = 'POST';
					options.url = `${BASE_URL}/ask`;
					options.body = { question: this.getNodeParameter('question', itemIndex) as string };
				} else if (operation === 'discoverTools') {
					options.url = `${BASE_URL}/tools`;
					options.qs = {
						q: this.getNodeParameter('q', itemIndex, '') as string,
						limit: this.getNodeParameter('limit', itemIndex, 50) as number,
					};
				} else if (operation === 'callTool') {
					const name = this.getNodeParameter('toolName', itemIndex) as string;
					const rawArgs = this.getNodeParameter('arguments', itemIndex, '{}') as string | IDataObject;
					let args: IDataObject;
					try {
						args = typeof rawArgs === 'string' ? (JSON.parse(rawArgs || '{}') as IDataObject) : rawArgs;
					} catch {
						throw new NodeOperationError(this.getNode(), 'Arguments must be valid JSON', {
							itemIndex,
						});
					}
					options.method = 'POST';
					options.url = `${BASE_URL}/v1/tools/${encodeURIComponent(name)}`;
					options.body = args;
				} else {
					throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`, {
						itemIndex,
					});
				}

				// The credential is optional. n8n throws when none is attached, so fall back to
				// an anonymous request in that one case; every other failure propagates.
				let response: unknown;
				try {
					response = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'pipeworxApi',
						options,
					);
				} catch (authError) {
					if (!/credentials/i.test((authError as Error).message ?? '')) {
						throw new NodeApiError(this.getNode(), authError as JsonObject, { itemIndex });
					}
					response = await this.helpers.httpRequest(options);
				}

				returnData.push({
					json: (typeof response === 'object' && response !== null
						? response
						: { result: response }) as IDataObject,
					pairedItem: { item: itemIndex },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: itemIndex },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex });
			}
		}

		return [returnData];
	}
}
