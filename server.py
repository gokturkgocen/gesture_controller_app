import cv2
import mediapipe as mp
import socketio
import threading

# SocketIO Server (standalone, no Flask needed)
sio = socketio.Server(cors_allowed_origins='*', async_mode='threading')
app = socketio.WSGIApp(sio)

# MediaPipe Setup
mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.7,
    min_tracking_confidence=0.5
)

connected_clients = []

@sio.event
def connect(sid, environ):
    connected_clients.append(sid)
    print(f'Client connected: {sid}')

@sio.event
def disconnect(sid):
    if sid in connected_clients:
        connected_clients.remove(sid)
    print(f'Client disconnected: {sid}')

def run_server():
    import eventlet
    import eventlet.wsgi
    print("Starting server on 0.0.0.0:5001 ...")
    eventlet.wsgi.server(eventlet.listen(('0.0.0.0', 5001)), app, log_output=False)

def track_hands():
    cap = cv2.VideoCapture(0)
    print("Camera started. Tracking index finger...")

    while True:
        success, img = cap.read()
        if not success:
            continue

        img = cv2.flip(img, 1)
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = hands.process(img_rgb)

        if results.multi_hand_landmarks:
            for hand_lms in results.multi_hand_landmarks:
                index_finger_tip = hand_lms.landmark[8]

                data = {
                    'x': float(index_finger_tip.x),
                    'y': float(index_finger_tip.y)
                }

                # Emit to ALL connected clients
                sio.emit('finger_data', data)

                # Draw landmarks on debug window
                mp_draw.draw_landmarks(img, hand_lms, mp_hands.HAND_CONNECTIONS)

                # Draw a circle on index finger tip
                h, w, _ = img.shape
                cx, cy = int(index_finger_tip.x * w), int(index_finger_tip.y * h)
                cv2.circle(img, (cx, cy), 15, (0, 255, 0), cv2.FILLED)
                cv2.putText(img, f'({data["x"]:.2f}, {data["y"]:.2f})', (cx + 20, cy),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        cv2.imshow("Hand Tracker Debug", img)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == '__main__':
    # Server in background thread
    server_thread = threading.Thread(target=run_server)
    server_thread.daemon = True
    server_thread.start()

    # Camera on main thread (macOS requirement)
    track_hands()
