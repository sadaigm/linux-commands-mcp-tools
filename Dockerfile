FROM ubuntu:24.04

# Avoid prompts during package installation
ENV DEBIAN_FRONTEND=noninteractive

# Install dependencies
RUN apt-get update && apt-get install -y \
    curl \
    gnupg \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y \
    nodejs \
    man-db \
    manpages \
    manpages-dev \
    bsdmainutils \
    bash \
    && rm -rf /var/lib/apt/lists/*

# Re-enable man pages (Ubuntu slim/docker images often exclude them)
RUN yes | unminimize

WORKDIR /app

ENTRYPOINT ["/bin/bash"]
