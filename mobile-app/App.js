import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Dimensions, Text, SafeAreaView, Animated } from 'react-native';
import { io } from 'socket.io-client';

const { width, height } = Dimensions.get('window');
const BALL_SIZE = 60;

// MacBook's local IP address
const SERVER_IP = '192.168.0.20';
const PORT = '5001';

export default function App() {
  const [connected, setConnected] = useState(false);
  const ballX = useRef(new Animated.Value(width / 2 - BALL_SIZE / 2)).current;
  const ballY = useRef(new Animated.Value(height / 2 - BALL_SIZE / 2)).current;
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(`http://${SERVER_IP}:${PORT}`, {
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    socket.on('finger_data', (data) => {
      Animated.spring(ballX, {
        toValue: data.x * width - BALL_SIZE / 2,
        useNativeDriver: true,
        damping: 15,
        stiffness: 150,
      }).start();

      Animated.spring(ballY, {
        toValue: data.y * height - BALL_SIZE / 2,
        useNativeDriver: true,
        damping: 15,
        stiffness: 150,
      }).start();
    });

    socketRef.current = socket;

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gesture Ball Control</Text>
        <View style={[styles.statusBadge, { backgroundColor: connected ? '#4caf50' : '#f44336' }]}>
          <Text style={styles.statusText}>{connected ? 'Connected' : 'Offline'}</Text>
        </View>
        {!connected && (
          <Text style={styles.infoText}>Make sure the Python server is running on your MacBook.</Text>
        )}
      </View>

      <Animated.View
        style={[
          styles.ball,
          {
            transform: [
              { translateX: ballX },
              { translateY: ballY },
            ],
          },
        ]}
      />

      <View style={styles.footer}>
        <Text style={styles.coordinateText}>Move your index finger in front of MacBook camera</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  infoText: {
    color: '#94a3b8',
    marginTop: 10,
    fontSize: 12,
    textAlign: 'center',
  },
  ball: {
    position: 'absolute',
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: '#38bdf8',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    alignItems: 'center',
  },
  coordinateText: {
    color: '#64748b',
    fontSize: 14,
  },
});
