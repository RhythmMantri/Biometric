# BioShield IoT - Hardware Setup Guide

This guide describes the physical configuration, wiring, and software setup for the BioShield IoT ESP8266 node.

## 🛠️ Components List

- **ESP8266** (NodeMCU or Wemos D1 Mini)
- **MFRC522** RFID Reader
- **16x2 LCD** with I2C Module (PCF8574)
- **SG90** Servo Motor
- **Bumper Switch** (Optional, for physical Master Mode)
- **Jumper Wires** & Breadboard

## 🔌 Wiring Diagram

| Component | Pin (ESP8266) | Pin (Label) | Description |
| :--- | :--- | :--- | :--- |
| **MFRC522** | D4 | SDA / CS | Chip Select (SS) |
| | D5 | SCK | Serial Clock (SPI) |
| | D6 | MISO | Master In Slave Out (SPI) |
| | D7 | MOSI | Master Out Slave In (SPI) |
| | D3 | RST | Reset Line |
| | GND | GND | Ground |
| | 3V3 | 3.3V | **Power (DO NOT USE 5V)** |
| **I2C LCD** | D1 | SCL | I2C Clock |
| | D2 | SDA | I2C Data |
| | 5V / VIN | VCC | **Power (Requires 5V)** |
| | GND | GND | Ground |
| **Servo** | D8 | Signal (Orange) | PWM Signal |
| | 5V / VIN | VCC (Red) | Power |
| | GND | GND (Brown) | Ground |

> [!CAUTION]
> Ensure the **MFRC522** is powered by the **3.3V** pin. Connecting it to 5V will permanently damage the RFID module. The **LCD** and **Servo**, however, typically require **5V** to operate correctly.

## 💻 Software Setup

1. **Arduino IDE**: Install the [Arduino IDE](https://www.arduino.cc/en/software).
2. **ESP8266 Core**: Add `http://arduino.esp8266.com/stable/package_esp8266com_index.json` to Preferences -> Additional Boards Manager URLs. Then install **esp8266** in Boards Manager.
3. **Libraries**: Install the following from the Library Manager:
   - `MFRC522` by GithubCommunity
   - `LiquidCrystal I2C` by Frank de Brabander
   - `Servo` (Built-in)
4. **Configuration**:
   - Open `hardware.ino`.
   - Update `ssid`, `password`, and `serverUrl`.
   - Identify your "Master" card UID by scanning it and checking the Serial Monitor, then update `masterUID` in the code.
5. **Flash**: Upload the sketch to your ESP8266.

## 🏃 Operation

1. **Boot**: The LCD will show "CONNECTING" followed by the local IP address.
2. **User Mode**: Scan an enrolled card to unlock the servo. Unauthorized cards will trigger a security incident displayed on the BioShield dashboard.
3. **Master Mode**: Scan your **Master Card** once to enter Master Mode. The LCD will display "MASTER MODE". In this state, the next card scanned will be automatically enrolled on the server. Scan the Master Card again to return to User Mode.
