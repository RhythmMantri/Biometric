/*
 * BioShield IoT - Hardware Node Firmware
 * Controller: ESP8266 (NodeMCU/Wemos D1 Mini)
 * Components: MFRC522 (RFID), 16x2 I2C LCD, SG90 Servo
 * 
 * Pinout (Standard NodeMCU D-numbers):
 * RFID (SPI): RST->D3, CS(SDA)->D4, MOSI->D7, MISO->D6, SCK->D5
 * LCD (I2C): SCL->D1, SDA->D2
 * Servo: PWM->D8
 */

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Servo.h>

// --- Configuration ---
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const String serverUrl = "http://YOUR_SERVER_IP:8000/api";

// --- Hardware Pins ---
#define RST_PIN  D3
#define SS_PIN   D4
#define SERVO_PIN D8

// --- Objects ---
MFRC522 mfrc522(SS_PIN, RST_PIN);
LiquidCrystal_I2C lcd(0x27, 16, 2); // Change address if needed (0x3F or 0x27)
Servo myServo;

// --- State ---
bool masterMode = false;
String masterUID = "XX XX XX XX"; // Set your first card as master here

void setup() {
  Serial.begin(115200);
  
  // LCD Init
  lcd.init();
  lcd.backlight();
  displayMessage("PARINMAS", "SYSTEM BOOTING");

  // WiFi Init
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  displayMessage("CONNECTED", WiFi.localIP().toString());
  delay(1000);

  // SPI & RFID Init
  SPI.begin();
  mfrc522.PCD_Init();
  
  // Servo Init
  myServo.attach(SERVO_PIN);
  myServo.write(0); // Locked position

  displayMessage("SCAN CARD", "NODE: ONLINE");
}

void loop() {
  // Check for new card
  if (!mfrc522.PICC_IsNewCardPresent() || !mfrc522.PICC_ReadCardSerial()) {
    return;
  }

  // Get UID
  String uid = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    uid += String(mfrc522.uid.uidByte[i] < 0x10 ? " 0" : " ");
    uid += String(mfrc522.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  uid.trim();

  Serial.println("Card Detected: " + uid);

  // Check if Master Card
  if (uid == masterUID) {
    toggleMasterMode();
  } else {
    if (masterMode) {
      enrollCard(uid);
    } else {
      verifyIdentity(uid);
    }
  }

  delay(2000);
  mfrc522.PICC_HaltA();
  displayMessage(masterMode ? "MASTER MODE" : "SCAN CARD", "NODE: ONLINE");
}

// --- Logic Modules ---

void verifyIdentity(String uid) {
  displayMessage("VERIFYING...", uid);
  
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    WiFiClient client;
    
    http.begin(client, serverUrl + "/verify");
    http.addHeader("Content-Type", "application/json");
    
    // Send type: RFID to trigger the 1:N backend hashing identification!
    String json = "{\"user_id\":\"" + uid + "\", \"type\":\"RFID\"}";
    int httpCode = http.POST(json);

    if (httpCode > 0) {
      String payload = http.getString();
      
      // Simple parse to find if accepted is true
      if (payload.indexOf("\"accepted\": true") > 0 || payload.indexOf("\"accepted\":true") > 0) {
        displayMessage("REGISTERED", "ACCESS GRANTED");
        unlockServo();
      } else {
        displayMessage("NOT REGISTERED", "ACCESS DENIED");
        reportIncident("Unauthorized Access Attempt", uid);
      }
    } else {
       displayMessage("ERROR", "SERVER OFFLINE");
    }
    http.end();
  }
}

void enrollCard(String uid) {
  displayMessage("ENROLLING...", uid);
  
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    WiFiClient client;
    
    http.begin(client, serverUrl + "/enroll");
    http.addHeader("Content-Type", "application/json");
    
    String json = "{\"user_id\":\"" + uid + "\", \"type\":\"RFID\"}";
    int httpCode = http.POST(json);

    if (httpCode == 200) {
      displayMessage("ENROLLED", "SUCCESS");
    } else {
      displayMessage("ENROLL FAILED", "SERVER ERROR");
    }
    http.end();
  }
}

void reportIncident(String type, String uid) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    WiFiClient client;
    http.begin(client, serverUrl + "/security/incidents");
    http.addHeader("Content-Type", "application/json");
    
    String json = "{\"type\":\"" + type + "\", \"userId\":\"" + uid + "\", \"severity\":\"High\"}";
    http.POST(json);
    http.end();
  }
}

void toggleMasterMode() {
  masterMode = !masterMode;
  if (masterMode) {
    displayMessage("MASTER MODE", "READY TO ENROLL");
  } else {
    displayMessage("USER MODE", "SCAN TO VERIFY");
  }
  delay(1500);
}

void unlockServo() {
  myServo.write(90); // Unlock
  delay(5000);
  myServo.write(0);  // Lock
}

void displayMessage(String line1, String line2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1);
  lcd.setCursor(0, 1);
  lcd.print(line2);
}
