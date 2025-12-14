// Types
export interface BroadcastRequest {
  title: string;
  description: string;
  imageUrl?: string;
  apiKey: string;
}

export interface SubscriptionRequest {
  token: string;
  apiKey: string;
}

export interface ServiceAccount {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
}

