# Use the official MySQL image as the base image
FROM mysql:8.0 AS user-data-service-db

# Set environment variables
ENV MYSQL_ROOT_PASSWORD=root
ENV MYSQL_DATABASE=user-data-service

# Expose MySQL port
EXPOSE 3306

# Copy custom MySQL configuration if needed
# COPY my.cnf /etc/mysql/conf.d/

# Add any additional setup scripts if required
# COPY ./init.sql /docker-entrypoint-initdb.d/

# Set the default command to run when starting the container
CMD ["mysqld"]
