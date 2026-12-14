import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PipeworxApi implements ICredentialType {
	name = 'pipeworxApi';

	displayName = 'Pipeworx API';

	icon = { light: 'file:pipeworx.svg', dark: 'file:pipeworx.dark.svg' } as const;

	documentationUrl = 'https://github.com/pipeworx-io/n8n-nodes-pipeworx#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Optional. Pipeworx works without a key within the anonymous daily limit.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-Key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://gateway.pipeworx.io',
			url: '/tools',
			qs: { limit: 1 },
		},
	};
}
