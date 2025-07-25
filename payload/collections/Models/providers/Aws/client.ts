import { 
  BedrockRuntimeClient, 
  InvokeModelWithResponseStreamCommand,
  InvokeModelCommand 
} from '@aws-sdk/client-bedrock-runtime';

interface Args {
  model: string;
  apiKey: string; // Not used for AWS, kept for interface compatibility
  settings: {
    maxConcurrency?: number;
    maxRetries?: number;
    maxTokens?: number;
    stopSequences?: string[];
    streaming?: boolean;
    temperature?: number;
    topP?: number;
    topK?: number;
    anthropicVersion?: string;
  };
  prompt: string;
  systemPrompt?: string;
  image?: string | null;
  awsAccessKeyId?: string;
  awsSecretAccessKey?: string;
  awsRegion?: string;
}

// Type definitions for Claude messages
interface ImageContent {
  type: 'image';
  source: {
    type: 'base64';
    media_type: string;
    data: string;
  };
}

interface TextContent {
  type: 'text';
  text: string;
}

interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string | (ImageContent | TextContent)[];
}

// Function to process settings and convert string arrays to actual arrays
function processSettings(settings: any): any {
  const processed = { ...settings };
  
  // Handle stopSequences specifically
  if (processed.stopSequences) {
    if (typeof processed.stopSequences === 'string') {
      // Convert string to array - split by comma, newline, or semicolon
      processed.stopSequences = processed.stopSequences
        .split(/[,;\n]/)
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);
    }
    // If it's already an array, keep it as is
    if (!Array.isArray(processed.stopSequences)) {
      processed.stopSequences = [];
    }
  }

  // Convert other string values to appropriate types
  Object.keys(processed).forEach(key => {
    const value = processed[key];
    
    // Convert numeric strings to numbers
    if (typeof value === 'string' && !isNaN(Number(value)) && value.trim() !== '') {
      processed[key] = Number(value);
    }
    
    // Convert boolean strings to booleans
    if (value === 'true') processed[key] = true;
    if (value === 'false') processed[key] = false;
  });

  return processed;
}

export default async function runAws({ 
  model, 
  apiKey, 
  settings, 
  prompt, 
  systemPrompt, 
  image,
  awsAccessKeyId,
  awsSecretAccessKey,
  awsRegion 
}: Args) {
  const { 
    maxTokens, 
    stopSequences, 
    streaming, 
    temperature, 
    topP, 
    topK,
    anthropicVersion 
  } = settings;

  try {
    // Configure AWS credentials
    const clientConfig: any = {
      region: awsRegion || 'us-east-1'
    };

    if (awsAccessKeyId && awsSecretAccessKey) {
      clientConfig.credentials = {
        accessKeyId: awsAccessKeyId,
        secretAccessKey: awsSecretAccessKey
      };
    }

    const client = new BedrockRuntimeClient(clientConfig);

    // Check if this is a Claude model
    const isClaudeModel = model.startsWith('anthropic.claude') || model.startsWith('us.anthropic.claude');

    // Process settings to handle different data types
    const processedSettings = processSettings(settings);

    // Build the request body based on the model
    let requestBody: any;
    
    if (isClaudeModel) {
      // For Claude models - use proper Messages API format
      const messages: ClaudeMessage[] = [];
      
      if (image) {
        // Handle image input for Claude
        const imageContent: ImageContent = {
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/jpeg', // or determine from image data
            data: image.replace(/^data:image\/[a-z]+;base64,/, '') // Remove data URL prefix if present
          }
        };
        
        const textContent: TextContent = {
          type: 'text',
          text: prompt
        };
        
        messages.push({
          role: 'user',
          content: [imageContent, textContent]
        });
      } else {
        messages.push({
          role: 'user',
          content: prompt
        });
      }

      // Use proper Claude Messages API format with processed settings
      requestBody = {
        anthropic_version: processedSettings.anthropicVersion || anthropicVersion || 'bedrock-2023-05-31',
        max_tokens: processedSettings.maxTokens || maxTokens || 1000,
        messages: messages,
        ...(processedSettings.temperature && { temperature: processedSettings.temperature }),
        ...(processedSettings.topP && { top_p: processedSettings.topP }),
        ...(processedSettings.topK && { top_k: processedSettings.topK }),
        ...(processedSettings.stopSequences && { stop_sequences: processedSettings.stopSequences }),
        ...(systemPrompt && { system: systemPrompt })
      };
    } else {
      // For other models, use a generic format
      requestBody = {
        inputText: prompt,
        textGenerationConfig: {
          maxTokenCount: processedSettings.maxTokens || maxTokens || 1000,
          ...(processedSettings.temperature && { temperature: processedSettings.temperature }),
          ...(processedSettings.topP && { topP: processedSettings.topP }),
          ...(processedSettings.stopSequences && { stopSequences: processedSettings.stopSequences })
        }
      };
    }

    console.log('Request body being sent:', JSON.stringify(requestBody, null, 2));
    console.log('Model ID:', model);
    console.log('Is Claude Model:', isClaudeModel);
    console.log('Processed settings:', processedSettings);

    const body = JSON.stringify(requestBody);

    if (streaming ?? true) {
      // Streaming response
      const command = new InvokeModelWithResponseStreamCommand({
        modelId: model,
        body: body,
        contentType: 'application/json',
        accept: 'application/json'
      });

      const response = await client.send(command);
      console.log('Streaming response received from AWS Bedrock', response);

      if (!response.body) {
        throw new Error('No response body received from AWS Bedrock');
      }

      // Return a ReadableStream for streaming responses
      return new ReadableStream({
        async start(controller) {
          try {
            if (response.body) {
              for await (const chunk of response.body) {
                console.log('Raw chunk received:', chunk);
                
                if (chunk.chunk?.bytes) {
                  const chunkData = JSON.parse(
                    new TextDecoder().decode(chunk.chunk.bytes)
                  );
                  
                  console.log('Parsed chunk data:', chunkData);
                  
                  let content = '';
                  
                  if (isClaudeModel) {
                    // Handle Claude response format
                    if (chunkData.type === 'content_block_delta') {
                      content = chunkData.delta?.text || '';
                    } else if (chunkData.type === 'message_delta') {
                      content = chunkData.delta?.text || '';
                    } else if (chunkData.delta?.text) {
                      content = chunkData.delta.text;
                    } else if (chunkData.completion) {
                      content = chunkData.completion;
                    }
                  } else {
                    // Handle other model formats
                    content = chunkData.outputText || chunkData.text || chunkData.completion || '';
                  }
                  
                  console.log('Extracted content:', content);
                  
                  if (content) {
                    console.log('Enqueuing content: line 244', content);
                    controller.enqueue(`data: ${JSON.stringify({ content })}\n\n`);
                  }
                }
              }
            }
            controller.close();

          } catch (error) {
            console.error('Streaming error:', error);
            controller.error(error);
          }
        },
      });

    } else {
      // Non-streaming response
      const command = new InvokeModelCommand({
        modelId: model,
        body: body,
        contentType: 'application/json',
        accept: 'application/json'
      });

      const response = await client.send(command);
      
      if (!response.body) {
        throw new Error('No response body received from AWS Bedrock');
      }

      const responseBody = JSON.parse(new TextDecoder().decode(response.body));
      console.log('Non-streaming response:', responseBody);
      
      if (isClaudeModel) {
        // Handle Claude response format
        return responseBody.content?.[0]?.text || responseBody.completion || '';
      } else {
        // Handle other model formats
        return responseBody.results?.[0]?.outputText || responseBody.completion || '';
      }
    }
  } catch (error) {
    console.error('AWS Bedrock error:', error);
    throw new Error(`AWS Bedrock error: ${error.message}`);
  }
}