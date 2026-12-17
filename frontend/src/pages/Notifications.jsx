import React from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../axiosConfig';
import { useAuth } from '../context/AuthContext';

const Notifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = React.useState([]);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const response = await axiosInstance.get('/api/notifications', {
                    headers: { Authorization: `Bearer ${user.token}` },
                });
                setNotifications(response.data);
            } catch (requestError) {
                setError(requestError.response?.data?.message || 'Unable to load notifications');
            }
        };

        if (user) fetchNotifications();
    }, [user]);

    const markRead = async (notificationId) => {
        try {
            const response = await axiosInstance.put(
                `/api/notifications/${notificationId}/read`,
                {},
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            setNotifications((current) => current.map((notification) =>
                notification._id === notificationId
                    ? { ...notification, read: response.data.read }
                    : notification
            ));
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to update notification');
        }
    };

    if (!user) {
        return <h2 className="center">Please <Link to="/login">log in</Link> to view notifications.</h2>;
    }

    return (
        <section className="notifications container">
            <h2>Notifications</h2>
            {error && <p className="form_error-message">{error}</p>}
            {!notifications.length && !error ? <p>You have no notifications.</p> : (
                <div className="notification-list">
                    {notifications.map((notification) => (
                        <article
                            key={notification._id}
                            className={`notification ${notification.read ? '' : 'notification--unread'}`}
                        >
                            <div>
                                <p>{notification.message}</p>
                                <small>{new Date(notification.createdAt).toLocaleString()}</small>
                            </div>
                            <div className="notification-actions">
                                {notification.post && <Link className="btn sm" to={`/post/${notification.post._id}`}>View post</Link>}
                                {!notification.read && (
                                    <button className="btn sm primary" onClick={() => markRead(notification._id)}>Mark as read</button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};

export default Notifications;
