variable "aws_region" {
  description = "Primary AWS region"
  type        = string
  default     = "us-east-1"
}

variable "instance_name" {
  description = "Name of the EC2 instance"
  type        = string
  default     = "HermesTrip"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "app_port" {
  description = "The port used by the application"
  type        = number
  default     = 80
}

variable "release_sha" {
  description = "Git commit to deploy"
  type        = string
}
