import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { EmailConfig, SendEmailDto, EmailResponse } from './interfaces/mail.interface';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const config: EmailConfig = {
      host: 'smtp.gmail.com',
      port: 465,
      secure: true, 
      auth: {
        user: process.env.GMAIL_USER || '',
        pass: process.env.GMAIL_PASSWORD || '',
      },
    };

    this.transporter = nodemailer.createTransport(config);
  }

  async sendEmail(emailDto: SendEmailDto): Promise<EmailResponse> {
    const retries = 3;
    const delay = 2000;
    let lastError: EmailResponse | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        this.logger.log(`Sending email attempt ${attempt} to ${emailDto.to}`);

        const mailOptions = {
          from: process.env.GMAIL_USER,
          to: emailDto.to,
          subject: emailDto.subject,
          text: emailDto.text,
          html: emailDto.html,
        };

        const result = await this.transporter.sendMail(mailOptions);

        this.logger.log(`Email sent successfully to ${emailDto.to} on attempt ${attempt}`);
        
        return {
          success: true,
          attempt,
          messageId: result.messageId,
        };

      } catch (error) {
        this.logger.error(`Email sending failed on attempt ${attempt}:`, error.message);

        lastError = {
          success: false,
          attempt,
          error: `Unexpected error: ${error.message}`,
        };

        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    return lastError || {
      success: false,
      attempt: retries,
      error: 'Unknown error occurred',
    };
  }
}