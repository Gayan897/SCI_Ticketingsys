import { Injectable, Logger } from '@nestjs/common';
import { FirebaseService } from '../../firebase/firebase.service';
import { NotificationsGateway } from './notifications.gateway';

export interface SendNotificationDto {
  userId: string;
  title: string;
  message: string;
  type: string;
  referenceId?: string;
  referenceType?: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly COLLECTION = 'notifications';

  constructor(
    private firebaseService: FirebaseService,
    private notificationsGateway: NotificationsGateway,
  ) {}

  async sendNotification(dto: SendNotificationDto) {
    const id = this.firebaseService.generateId(this.COLLECTION);
    const now = new Date().toISOString();

    const notification = {
      id,
      userId: dto.userId,
      title: dto.title,
      message: dto.message,
      type: dto.type,
      referenceId: dto.referenceId || null,
      referenceType: dto.referenceType || null,
      isRead: false,
      createdAt: now,
    };

    await this.firebaseService.doc(this.COLLECTION, id).set(notification);

    // Push real-time over WebSocket
    this.notificationsGateway.emitToUser(dto.userId, 'notification', notification);
    this.notificationsGateway.broadcast('system_event', {
      type: dto.type,
      title: dto.title,
      referenceId: dto.referenceId,
      timestamp: now,
    });

    return notification;
  }

  async getUserNotifications(userId: string) {
    const snap = await this.firebaseService
      .collection(this.COLLECTION)
      .where('userId', '==', userId)
      .get();

    const notifs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    notifs.sort(
      (a: any, b: any) =>
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    );
    return notifs.slice(0, 50);
  }

  async markAsRead(notificationId: string) {
    await this.firebaseService.doc(this.COLLECTION, notificationId).update({
      isRead: true,
      readAt: new Date().toISOString(),
    });
    return { success: true };
  }

  async markAllAsRead(userId: string) {
    const snap = await this.firebaseService
      .collection(this.COLLECTION)
      .where('userId', '==', userId)
      .where('isRead', '==', false)
      .get();

    const batch = this.firebaseService.batch();
    snap.docs.forEach((doc) => {
      batch.update(doc.ref, { isRead: true, readAt: new Date().toISOString() });
    });
    await batch.commit();

    return { updated: snap.size };
  }

  async getUnreadCount(userId: string) {
    const snap = await this.firebaseService
      .collection(this.COLLECTION)
      .where('userId', '==', userId)
      .where('isRead', '==', false)
      .get();

    return { unreadCount: snap.size };
  }
}

