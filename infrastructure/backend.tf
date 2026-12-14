terraform {
  backend "s3" {
    bucket       = "hermestrip-tfstate-drex97"
    key          = "hermestrip/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
