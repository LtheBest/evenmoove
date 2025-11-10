/**
 * Email Templates for TEAMMOVE
 * Professional templates for SendGrid integration
 */

const BRAND_COLOR = "#2563eb"; // Blue-600
const BRAND_NAME = "TEAMMOVE";

const baseEmailStyle = `
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    line-height: 1.6;
    color: #374151;
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
  }
  .header {
    background-color: ${BRAND_COLOR};
    color: white;
    padding: 30px 20px;
    text-align: center;
    border-radius: 8px 8px 0 0;
  }
  .header h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
  }
  .content {
    background-color: #ffffff;
    padding: 30px 20px;
    border: 1px solid #e5e7eb;
    border-top: none;
  }
  .footer {
    background-color: #f9fafb;
    padding: 20px;
    text-align: center;
    border-radius: 0 0 8px 8px;
    font-size: 12px;
    color: #6b7280;
  }
  .button {
    display: inline-block;
    background-color: ${BRAND_COLOR};
    color: white !important;
    padding: 12px 24px;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 500;
    margin: 20px 0;
  }
  .info-box {
    background-color: #f3f4f6;
    border-left: 4px solid ${BRAND_COLOR};
    padding: 15px;
    margin: 20px 0;
    border-radius: 4px;
  }
  .info-box p {
    margin: 5px 0;
  }
  .warning-box {
    background-color: #fef3c7;
    border-left: 4px solid #f59e0b;
    padding: 15px;
    margin: 20px 0;
    border-radius: 4px;
  }
  .success-box {
    background-color: #d1fae5;
    border-left: 4px solid #10b981;
    padding: 15px;
    margin: 20px 0;
    border-radius: 4px;
  }
`;

/**
 * Email de bienvenue après création de compte entreprise
 */
export function welcomeCompanyEmail(companyName: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>🚗 Bienvenue sur ${BRAND_NAME}</h1>
      </div>
      <div class="content">
        <h2>Bonjour ${companyName} !</h2>
        <p>Nous sommes ravis de vous accueillir sur <strong>${BRAND_NAME}</strong>, la plateforme qui simplifie l'organisation du covoiturage pour vos événements professionnels.</p>
        
        <div class="success-box">
          <p><strong>✅ Votre compte est maintenant actif !</strong></p>
          <p>Vous pouvez dès maintenant créer votre premier événement et inviter vos participants.</p>
        </div>

        <h3>🎯 Pour démarrer :</h3>
        <ol>
          <li>Créez votre premier événement</li>
          <li>Partagez le lien d'inscription ou le QR code</li>
          <li>Suivez les inscriptions en temps réel</li>
          <li>Laissez la magie opérer !</li>
        </ol>

        <a href="${process.env.BASE_URL || 'http://localhost:5000'}/dashboard" class="button">
          Accéder à mon dashboard
        </a>

        <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
        <p>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
        <p>Cet email a été envoyé à ${companyName}</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Email d'invitation à un événement
 */
export function eventInvitationEmail(
  eventName: string,
  eventDate: string,
  eventTime: string,
  eventLocation: string,
  signupLink: string,
  companyName: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>📅 Invitation : ${eventName}</h1>
      </div>
      <div class="content">
        <p>Bonjour,</p>
        <p><strong>${companyName}</strong> vous invite à participer à :</p>
        
        <div class="info-box">
          <p><strong>📍 Événement :</strong> ${eventName}</p>
          <p><strong>📅 Date :</strong> ${eventDate}</p>
          <p><strong>🕐 Heure :</strong> ${eventTime}</p>
          <p><strong>📌 Lieu :</strong> ${eventLocation}</p>
        </div>

        <h3>🚗 Organisez votre covoiturage</h3>
        <p>Inscrivez-vous dès maintenant et :</p>
        <ul>
          <li><strong>Proposez votre véhicule</strong> si vous êtes conducteur</li>
          <li><strong>Rejoignez un trajet</strong> si vous cherchez un covoiturage</li>
          <li><strong>Échangez</strong> avec les autres participants</li>
        </ul>

        <a href="${signupLink}" class="button">
          Je m'inscris maintenant
        </a>

        <div class="warning-box">
          <p><strong>⏱️ Ne tardez pas !</strong></p>
          <p>Les places en covoiturage partent vite. Inscrivez-vous dès que possible pour organiser votre trajet.</p>
        </div>

        <p>À bientôt,<br>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
        <p>Événement organisé par ${companyName}</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Email de confirmation d'inscription
 */
export function participantConfirmationEmail(
  firstName: string,
  eventName: string,
  eventDate: string,
  eventTime: string,
  eventLocation: string,
  role: "driver" | "passenger"
): string {
  const roleText = role === "driver" 
    ? "en tant que <strong>conducteur</strong>" 
    : "en tant que <strong>passager</strong>";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>✅ Inscription confirmée</h1>
      </div>
      <div class="content">
        <p>Bonjour ${firstName},</p>
        <p>Votre inscription ${roleText} est confirmée pour :</p>
        
        <div class="success-box">
          <p><strong>📍 ${eventName}</strong></p>
          <p>📅 ${eventDate} à ${eventTime}</p>
          <p>📌 ${eventLocation}</p>
        </div>

        ${role === "driver" ? `
          <h3>👨‍✈️ Prochaines étapes pour vous, conducteur :</h3>
          <ul>
            <li>Vous recevrez des notifications lorsque des passagers réservent une place</li>
            <li>Vous pourrez accepter ou refuser les demandes</li>
            <li>Vous pourrez échanger avec vos passagers avant le départ</li>
          </ul>
        ` : `
          <h3>👥 Prochaines étapes pour vous, passager :</h3>
          <ul>
            <li>Nous vous notifierons dès qu'un conducteur sera disponible dans votre zone</li>
            <li>Vous pourrez réserver votre place directement</li>
            <li>Vous recevrez les coordonnées du conducteur une fois la réservation confirmée</li>
          </ul>
        `}

        <div class="info-box">
          <p><strong>💡 Conseil</strong></p>
          <p>Consultez régulièrement vos emails ou notifications pour ne rien manquer des mises à jour de votre trajet.</p>
        </div>

        <p>Bon voyage !<br>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Email de notification : nouveau conducteur disponible
 */
export function newDriverNotificationEmail(
  firstName: string,
  distance: number,
  eventName: string,
  viewLink: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>🚗 Nouveau conducteur disponible !</h1>
      </div>
      <div class="content">
        <p>Bonjour ${firstName},</p>
        <p>Bonne nouvelle ! Un conducteur est maintenant disponible pour votre trajet vers <strong>${eventName}</strong>.</p>
        
        <div class="success-box">
          <p><strong>📍 Distance :</strong> À environ ${distance}km de votre point de départ</p>
          <p><strong>🎯 Action :</strong> Réservez votre place avant qu'elle ne soit prise !</p>
        </div>

        <a href="${viewLink}" class="button">
          Voir le trajet et réserver
        </a>

        <p>Les places partent vite, ne tardez pas !</p>
        <p>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Email de notification : nouvelle demande de réservation (pour conducteur)
 */
export function bookingRequestEmail(
  driverName: string,
  passengerName: string,
  eventName: string,
  departureAddress: string,
  dashboardLink: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>🙋 Nouvelle demande de réservation</h1>
      </div>
      <div class="content">
        <p>Bonjour ${driverName},</p>
        <p><strong>${passengerName}</strong> souhaite réserver une place dans votre trajet pour <strong>${eventName}</strong>.</p>
        
        <div class="info-box">
          <p><strong>👤 Passager :</strong> ${passengerName}</p>
          <p><strong>📍 Point de départ :</strong> ${departureAddress}</p>
        </div>

        <a href="${dashboardLink}" class="button">
          Accepter ou refuser la demande
        </a>

        <div class="warning-box">
          <p><strong>⏱️ Répondez rapidement</strong></p>
          <p>Le passager attend votre réponse pour confirmer son trajet.</p>
        </div>

        <p>Merci de votre participation !<br>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Email de notification : réservation acceptée (pour passager)
 */
export function bookingAcceptedEmail(
  passengerName: string,
  driverName: string,
  driverEmail: string,
  eventName: string,
  departureDate: string,
  departureTime: string,
  departureAddress: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>✅ Réservation confirmée !</h1>
      </div>
      <div class="content">
        <p>Bonjour ${passengerName},</p>
        <p>Excellente nouvelle ! <strong>${driverName}</strong> a accepté votre demande de covoiturage pour <strong>${eventName}</strong>.</p>
        
        <div class="success-box">
          <p><strong>👨‍✈️ Conducteur :</strong> ${driverName}</p>
          <p><strong>📧 Email :</strong> ${driverEmail}</p>
          <p><strong>📅 Date :</strong> ${departureDate}</p>
          <p><strong>🕐 Heure de départ :</strong> ${departureTime}</p>
          <p><strong>📍 Lieu de départ :</strong> ${departureAddress}</p>
        </div>

        <h3>📱 Prochaines étapes :</h3>
        <ol>
          <li>Contactez ${driverName} si nécessaire : ${driverEmail}</li>
          <li>Soyez à l'heure au point de départ</li>
          <li>N'oubliez pas le moyen de paiement convenu (si applicable)</li>
        </ol>

        <p>Bon voyage !<br>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Email de rappel 24h avant l'événement
 */
export function eventReminderEmail(
  firstName: string,
  eventName: string,
  eventDate: string,
  eventTime: string,
  eventLocation: string,
  role: "driver" | "passenger",
  additionalInfo?: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${baseEmailStyle}</style>
    </head>
    <body>
      <div class="header">
        <h1>⏰ Rappel : ${eventName}</h1>
      </div>
      <div class="content">
        <p>Bonjour ${firstName},</p>
        <p>Petit rappel : votre événement <strong>${eventName}</strong> a lieu demain !</p>
        
        <div class="warning-box">
          <p><strong>📅 Date :</strong> ${eventDate}</p>
          <p><strong>🕐 Heure :</strong> ${eventTime}</p>
          <p><strong>📌 Lieu :</strong> ${eventLocation}</p>
        </div>

        ${role === "driver" ? `
          <h3>👨‍✈️ Checklist conducteur :</h3>
          <ul>
            <li>✓ Vérifiez votre véhicule</li>
            <li>✓ Confirmez l'heure et le lieu avec vos passagers</li>
            <li>✓ Prévoyez le moyen de paiement convenu</li>
            <li>✓ Ayez le numéro de vos passagers à portée</li>
          </ul>
        ` : `
          <h3>👥 Checklist passager :</h3>
          <ul>
            <li>✓ Soyez à l'heure au point de rendez-vous</li>
            <li>✓ Contactez votre conducteur en cas d'imprévu</li>
            <li>✓ Préparez le moyen de paiement convenu</li>
            <li>✓ Ayez le numéro du conducteur à portée</li>
          </ul>
        `}

        ${additionalInfo ? `
          <div class="info-box">
            <p><strong>ℹ️ Information complémentaire :</strong></p>
            <p>${additionalInfo}</p>
          </div>
        ` : ''}

        <p>Bon trajet !<br>L'équipe ${BRAND_NAME}</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} ${BRAND_NAME} - Tous droits réservés</p>
      </div>
    </body>
    </html>
  `;
}

export default {
  welcomeCompanyEmail,
  eventInvitationEmail,
  participantConfirmationEmail,
  newDriverNotificationEmail,
  bookingRequestEmail,
  bookingAcceptedEmail,
  eventReminderEmail,
};
