import { Field } from "payload/dist/fields/config/types";

export const aws: Field = {
  type: 'group',
  name: 'aws',
  admin: {
    description: 'Add your AWS Bedrock configuration',
    condition: (data) => data.provider === 'aws',
  },
  fields: [
    {
      type: 'collapsible',
      label: 'AWS Bedrock Configuration',
      fields: [
        {
          type: 'text',
          name: 'modelname',
          required: true,
          admin: {
            description: 'Claude model ID from AWS Bedrock',
            placeholder: 'anthropic.claude-3-5-sonnet-20241022-v2:0'
          }
        },
        {
          type: 'select',
          name: 'awsRegion',
          required: true,
          defaultValue: 'us-east-1',
          options: [
            { label: 'US East 1 (N. Virginia)', value: 'us-east-1' },
            { label: 'US West 2 (Oregon)', value: 'us-west-2' },
            { label: 'EU West 3 (Paris)', value: 'eu-west-3' },
            { label: 'AP Southeast 1 (Singapore)', value: 'ap-southeast-1' },
            { label: 'AP Northeast 1 (Tokyo)', value: 'ap-northeast-1' },
          ],
          admin: {
            description: 'AWS region where Bedrock is available'
          }
        },
        {
          type: 'text',
          name: 'awsAccessKeyId',
          required: false,
          admin: {
            description: 'AWS Access Key ID (starts with AKIA...) - Leave empty to use IAM roles',
            placeholder: 'AKIAIOSFODNN7EXAMPLE'
          }
        },
        {
          type: 'text',
          name: 'awsSecretAccessKey',
          required: false,
          admin: {
            description: 'AWS Secret Access Key - Leave empty to use IAM roles',
            placeholder: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'
          }
        },
      ],
    },
  ],
}