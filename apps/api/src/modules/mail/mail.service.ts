import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import da from 'zod/v4/locales/da.cjs';

export interface sendInviteParams {
  to: string;
  institutionName: string;
  token: string;
  expiresAt: Date;
}
@Injectable()
export class MailerService {
  private readonly resend: Resend;
  private readonly logger = new Logger(MailerService.name);
  private readonly defaultFrom: string;
  private readonly appUrl: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.getOrThrow<string>('RESEND_API_KEY');
    this.resend = new Resend(apiKey);
    this.defaultFrom = configService.getOrThrow<string>('EMAIL_FROM');
    this.appUrl =
      configService.get<string>('ADMIN_APP_URL') ?? 'http://localhost:3001';
  }

  async sendAdminInvitation({
    to,
    institutionName,
    token,
    expiresAt,
  }: sendInviteParams) {
    const inviteUrl = `${this.appUrl}/accept-invite?token=${token}`;

    try {
      const { data, error } = await this.resend.emails.send({
        to,
        from: this.defaultFrom,
        subject: `Invitation to manage ${institutionName}`,
        html: `<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px;">
            <h2>Welcome to ${institutionName}</h2>
            <p>You have been invited as an Administrator for <strong>${institutionName}</strong>.</p>
            <p>Click the link below to accept the invitation and set up your administrative access:</p>
            <p style="margin: 24px 0;">
              <a href="${inviteUrl}" style="background-color: #111; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Accept Invitation
              </a>
            </p>
            <p style="font-size: 12px; color: #666;">
              This link will expire on ${expiresAt.toLocaleDateString()} at ${expiresAt.toLocaleTimeString()}.
            </p>
          </div>`,
      });

      if (error) {
        this.logger.error(`Resend API Error: ${error.message}`);
        throw new Error(`Failed to send invitation email: ${error.message}`);
      }

      return data;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error);
      throw error;
    }
  }
}
