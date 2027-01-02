import { google } from "googleapis";
import jwt from "jsonwebtoken";
import Integration from "../models/integration.model.js";
import { encrypt } from "../config/encrypt-decrypt.js";
import axios from "axios";

// ==========================================
// GOOGLE CONFIGURATION
// ==========================================

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;

const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.readonly",
];

const createGoogleOAuthClient = () => {
  return new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
};

// ==========================================
// INSTAGRAM CONFIGURATION
// ==========================================

const INSTAGRAM_APP_ID = process.env.INSTAGRAM_APP_ID;
const INSTAGRAM_APP_SECRET = process.env.INSTAGRAM_APP_SECRET;
const INSTAGRAM_CONFIG_ID = process.env.INSTAGRAM_CONFIG_ID;
const INSTAGRAM_REDIRECT_URI = process.env.INSTAGRAM_REDIRECT_URI;

const INSTAGRAM_GRAPH_VERSION = process.env.INSTAGRAM_GRAPH_VERSION || "v23.0";

const INSTAGRAM_SCOPES = ["instagram_basic", "instagram_content_publish"];

// ==========================================
// GOOGLE CONNECT
// ==========================================

export const connectGoogle = async (req, res) => {
  try {
    const userId = req.user._id;

    const state = jwt.sign(
      {
        userId: String(userId),
        purpose: "google-oauth",
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" },
    );

    const oauthClient = createGoogleOAuthClient();

    const url = oauthClient.generateAuthUrl({
      access_type: "offline",
      scope: GOOGLE_SCOPES,
      state,
      prompt: "consent",
    });

    return res.status(200).json({
      success: true,
      url,
    });
  } catch (error) {
    console.error("Google connect error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to initiate Google connection",
    });
  }
};

// ==========================================
// GOOGLE CALLBACK
// ==========================================

export const googleCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;

    // 1. Handle authorization failure

    if (error) {
      return res.redirect(`${process.env.FRONTEND_URL}/integrations?google=denied`);
    }

    // 2. Validate callback parameters

    if (!code || !state) {
      return res.status(400).json({
        success: false,
        message: "Missing OAuth parameters",
      });
    }

    // 3. Verify OAuth state

    let decoded;

    try {
      decoded = jwt.verify(state, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OAuth state",
      });
    }

    if (decoded.purpose !== "google-oauth" || !decoded.userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid OAuth state",
      });
    }

    const userId = decoded.userId;

    // 4. Create an independent OAuth client

    const oauthClient = createGoogleOAuthClient();

    // 5. Exchange authorization code for tokens

    const { tokens } = await oauthClient.getToken(code);

    if (!tokens.access_token) {
      throw new Error("Google access token not received");
    }

    oauthClient.setCredentials(tokens);

    // 6. Retrieve Google account profile

    const oauth2 = google.oauth2({
      version: "v2",
      auth: oauthClient,
    });

    const { data: profile } = await oauth2.userinfo.get();

    if (!profile.id || !profile.email) {
      throw new Error("Unable to identify Google account");
    }

    // 7. Find existing integration

    const filter = {
      userId,
      provider: "google",
      providerAccountId: profile.id,
    };

    let connection = await Integration.findOne(filter).select("+tokens.accessToken +tokens.refreshToken");

    // 8. Create integration if it doesn't exist

    if (!connection) {
      connection = new Integration({
        ...filter,
        services: [],
        tokens: {},
      });
    }

    // 9. Assign supported services

    connection.services = [...new Set([...(connection.services || []), "gmail", "google_calendar"])];

    // 10. Store account information

    connection.account = {
      ...connection.account?.toObject?.(),
      email: profile.email,
      displayName: profile.name || "",
    };

    // 11. Store granted scopes

    connection.scopes = tokens.scope ? tokens.scope.split(" ") : GOOGLE_SCOPES;

    // 12. Encrypt access token

    connection.tokens = connection.tokens || {};

    if (tokens.access_token) {
      connection.tokens.accessToken = encrypt(tokens.access_token);
    }

    // Preserve an existing refresh token if Google
    // doesn't return a new one.

    if (tokens.refresh_token) {
      connection.tokens.refreshToken = encrypt(tokens.refresh_token);
    }

    // 13. Store expiration

    if (tokens.expiry_date) {
      connection.tokens.expiresAt = new Date(tokens.expiry_date);
    }

    // 14. Update connection status

    connection.status = "connected";
    connection.connectedAt = new Date();

    await connection.save();

    // 15. Redirect to frontend

    return res.redirect(`${process.env.FRONTEND_URL}/integrations?google=connected`);
  } catch (error) {
    console.error("Google callback error:", error.message);

    return res.redirect(`${process.env.FRONTEND_URL}/integrations?google=failed`);
  }
};

// ==========================================
// INSTAGRAM CONNECT
// ==========================================

export const connectInstagram = async (req, res) => {
  try {
    const userId = req.user._id;

    const state = jwt.sign(
      {
        userId: String(userId),
        purpose: "instagram-oauth",
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" },
    );

    const params = new URLSearchParams({
      client_id: INSTAGRAM_APP_ID,
      config_id: INSTAGRAM_CONFIG_ID,
      display: "popup",
      override_default_response_type: "true",
      redirect_uri: INSTAGRAM_REDIRECT_URI,
      response_type: "code",
      state,
      prompt: "login",
    });

    const url = `https://www.facebook.com/dialog/oauth?${params.toString()}`;

    return res.status(200).json({
      success: true,
      url,
    });
  } catch (error) {
    console.error("Instagram connect error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to initiate Instagram connection",
    });
  }
};

// ==========================================
// INSTAGRAM CALLBACK
// ==========================================

export const instagramCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;

    // 1. Handle authorization failure

    if (error) {
      return res.redirect(`${process.env.FRONTEND_URL}/integrations?instagram=denied`);
    }

    // 2. Validate callback parameters

    if (!code || !state) {
      return res.status(400).json({
        success: false,
        message: "Missing OAuth parameters",
      });
    }

    // 3. Verify OAuth state

    let decoded;

    try {
      decoded = jwt.verify(state, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OAuth state",
      });
    }

    if (decoded.purpose !== "instagram-oauth" || !decoded.userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid OAuth state",
      });
    }

    const userId = decoded.userId;

    // 4. Exchange authorization code for access token

    const tokenResponse = await axios.get(`https://graph.facebook.com/${INSTAGRAM_GRAPH_VERSION}/oauth/access_token`, {
      params: {
        client_id: INSTAGRAM_APP_ID,
        client_secret: INSTAGRAM_APP_SECRET,
        redirect_uri: INSTAGRAM_REDIRECT_URI,
        code,
      },
      timeout: 15000,
    });

    const userAccessToken = tokenResponse.data?.access_token;

    if (!userAccessToken) {
      throw new Error("Instagram access token not received");
    }

    // 5. Retrieve assigned Instagram accounts

    const assignedAccounts = await axios.get(
      `https://graph.facebook.com/${INSTAGRAM_GRAPH_VERSION}/me/assigned_instagram_accounts`,
      {
        params: {
          fields: "id,username",
          access_token: userAccessToken,
        },
        timeout: 15000,
      },
    );

    const instagramAccounts = assignedAccounts.data?.data;

    if (!instagramAccounts?.length) {
      return res.redirect(`${process.env.FRONTEND_URL}/integrations?instagram=no_account`);
    }

    // 6. Extract Instagram account ID

    const instagramAccount = instagramAccounts[0];

    const dynamicAccountId = instagramAccount.id;

    // 7. Retrieve Instagram profile

    const profile = await axios.get(`https://graph.facebook.com/${INSTAGRAM_GRAPH_VERSION}/${dynamicAccountId}`, {
      params: {
        fields: "id,username,name",
        access_token: userAccessToken,
      },
      timeout: 15000,
    });

    const instagramProfile = profile.data;

    if (!instagramProfile?.id || !instagramProfile?.username) {
      throw new Error("Unable to identify Instagram account");
    }

    // 8. Find existing integration

    const filter = {
      userId,
      provider: "instagram",
      providerAccountId: instagramProfile.id,
    };

    let connection = await Integration.findOne(filter).select("+tokens.accessToken");

    // 9. Create integration if it doesn't exist

    if (!connection) {
      connection = new Integration({
        ...filter,
        services: [],
        tokens: {},
      });
    }

    // 10. Assign services

    connection.services = [...new Set([...(connection.services || []), "instagram"])];

    // 11. Store Instagram account details

    connection.account = {
      ...connection.account?.toObject?.(),
      username: instagramProfile.username,
      displayName: instagramProfile.name || instagramProfile.username,
    };

    // 12. Store scopes

    connection.scopes = INSTAGRAM_SCOPES;

    // 13. Encrypt access token

    connection.tokens = connection.tokens || {};

    connection.tokens.accessToken = encrypt(userAccessToken);

    // 14. Store expiration if available

    if (tokenResponse.data.expires_in) {
      connection.tokens.expiresAt = new Date(Date.now() + tokenResponse.data.expires_in * 1000);
    }

    // 15. Update connection status

    connection.status = "connected";
    connection.connectedAt = new Date();

    await connection.save();

    // 16. Redirect to frontend

    return res.redirect(`${process.env.FRONTEND_URL}/integrations?instagram=connected`);
  } catch (error) {
    console.error("Instagram callback error:", error.response?.data || error.message);

    return res.redirect(`${process.env.FRONTEND_URL}/integrations?instagram=failed`);
  }
};
